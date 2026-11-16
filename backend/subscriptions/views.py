from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.exceptions import NotFound, PermissionDenied, ValidationError
from rest_framework.response import Response

from organizations.models import Membership, Organization

from .models import OrganizationSubscription, PaymentIntent, SubscriptionPlan
from .serializers import (
    CreateCheckoutSerializer,
    OrganizationSubscriptionStatusSerializer,
    PaymentIntentSerializer,
    SubscriptionPlanSerializer,
)


class _AdminOrOwner:
    @staticmethod
    def require_admin_or_owner(organization, user):
        membership = Membership.objects.filter(
            organization=organization, user=user
        ).first()
        if membership is None or membership.role not in (
            Membership.Role.OWNER,
            Membership.Role.ADMIN,
        ):
            raise PermissionDenied(
                "Only organization owners and administrators can do this."
            )


class SubscriptionPlanViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = SubscriptionPlan.objects.filter(is_active=True)
    serializer_class = SubscriptionPlanSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = "code"

    def get_queryset(self):
        return SubscriptionPlan.objects.filter(is_active=True).order_by(
            "monthly_price_minor", "name"
        )


class PaymentIntentViewSet(viewsets.ViewSet):
    permission_classes = [permissions.IsAuthenticated]

    def _get_organization(self, slug):
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            raise NotFound("Organization not found.")

    def list(self, request, slug=None):
        organization = self._get_organization(slug)
        _AdminOrOwner.require_admin_or_owner(organization, request.user)
        intents = (
            PaymentIntent.objects.filter(organization=organization)
            .select_related("plan")
            .order_by("-created_at")
        )
        serializer = PaymentIntentSerializer(intents, many=True)
        return Response(serializer.data)

    def create(self, request, slug=None):
        organization = self._get_organization(slug)
        _AdminOrOwner.require_admin_or_owner(organization, request.user)

        serializer = CreateCheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        plan_id = serializer.validated_data["plan_id"]

        try:
            plan = SubscriptionPlan.objects.get(pk=plan_id, is_active=True)
        except SubscriptionPlan.DoesNotExist:
            raise NotFound("Plan not found or not active.")

        if plan.monthly_price_minor is None:
            raise ValidationError("This plan does not have a price set.")

        with transaction.atomic():
            PaymentIntent.objects.filter(
                organization=organization,
                plan=plan,
                status=PaymentIntent.Status.PENDING,
            ).update(status=PaymentIntent.Status.CANCELLED)

            intent = PaymentIntent.objects.create(
                organization=organization,
                plan=plan,
                amount_minor=plan.monthly_price_minor,
                currency=plan.currency,
                status=PaymentIntent.Status.PENDING,
            )

        return Response(
            PaymentIntentSerializer(intent).data, status=status.HTTP_201_CREATED
        )

    def retrieve(self, request, slug=None, pk=None):
        organization = self._get_organization(slug)
        _AdminOrOwner.require_admin_or_owner(organization, request.user)
        try:
            intent = PaymentIntent.objects.get(
                pk=pk, organization=organization
            )
        except PaymentIntent.DoesNotExist:
            raise NotFound("Payment intent not found.")
        serializer = PaymentIntentSerializer(intent)
        return Response(serializer.data)

    @action(detail=True, methods=["post"])
    def cancel(self, request, slug=None, pk=None):
        organization = self._get_organization(slug)
        _AdminOrOwner.require_admin_or_owner(organization, request.user)
        try:
            intent = PaymentIntent.objects.get(
                pk=pk, organization=organization
            )
        except PaymentIntent.DoesNotExist:
            raise NotFound("Payment intent not found.")

        if intent.status != PaymentIntent.Status.PENDING:
            raise ValidationError(
                f"Cannot cancel a payment intent with status '{intent.status}'."
            )

        intent.status = PaymentIntent.Status.CANCELLED
        intent.save(update_fields=["status", "updated_at"])
        serializer = PaymentIntentSerializer(intent)
        return Response(serializer.data)

    @action(detail=False, methods=["post"], url_path="plans/(?P<plan_code>[^/.]+)/checkout")
    def checkout(self, request, slug=None, plan_code=None):
        organization = self._get_organization(slug)
        _AdminOrOwner.require_admin_or_owner(organization, request.user)

        try:
            plan = SubscriptionPlan.objects.get(code=plan_code, is_active=True)
        except SubscriptionPlan.DoesNotExist:
            raise NotFound("Plan not found or not active.")

        if plan.monthly_price_minor is None:
            raise ValidationError("This plan does not have a price set.")

        with transaction.atomic():
            PaymentIntent.objects.filter(
                organization=organization,
                plan=plan,
                status=PaymentIntent.Status.PENDING,
            ).update(status=PaymentIntent.Status.CANCELLED)

            intent = PaymentIntent.objects.create(
                organization=organization,
                plan=plan,
                amount_minor=plan.monthly_price_minor,
                currency=plan.currency,
                status=PaymentIntent.Status.PENDING,
            )

        return Response(
            PaymentIntentSerializer(intent).data, status=status.HTTP_201_CREATED
        )

    @action(detail=False, methods=["post"], url_path="webhook")
    def webhook(self, request):
        provider = request.data.get("provider", "unknown")
        reference = request.data.get("reference")
        status_value = request.data.get("status")
        metadata = request.data.get("metadata", {})

        if not reference or not status_value:
            raise ValidationError("reference and status are required.")

        try:
            intent = PaymentIntent.objects.get(provider_reference=reference)
        except PaymentIntent.DoesNotExist:
            raise NotFound("Payment intent not found for this reference.")

        if intent.status == PaymentIntent.Status.COMPLETED:
            return Response({"detail": "Already completed."})

        new_status = status_value.lower()
        if new_status not in dict(PaymentIntent.Status.choices):
            raise ValidationError(f"Invalid status: {status_value}.")

        with transaction.atomic():
            intent.status = new_status
            intent.provider_metadata = metadata
            if new_status == PaymentIntent.Status.COMPLETED:
                intent.completed_at = timezone.now()
                OrganizationSubscription.objects.update_or_create(
                    organization=intent.organization,
                    defaults={
                        "plan": intent.plan,
                        "status": OrganizationSubscription.Status.ACTIVE,
                        "current_period_ends_at": None,
                    },
                )
            intent.save(update_fields=["status", "provider_metadata", "completed_at", "updated_at"])

        return Response({"detail": f"Payment intent updated to {new_status}."})


class SubscriptionViewSet(viewsets.ViewSet):
    """Read-only subscription status for an organization."""

    permission_classes = [permissions.IsAuthenticated]

    def _get_organization(self, slug):
        try:
            return Organization.objects.get(slug=slug)
        except Organization.DoesNotExist:
            raise NotFound("Organization not found.")

    def retrieve(self, request, slug=None):
        organization = self._get_organization(slug)
        _AdminOrOwner.require_admin_or_owner(organization, request.user)
        serializer = OrganizationSubscriptionStatusSerializer(
            organization, context=self.get_serializer_context()
        )
        return Response(serializer.data)