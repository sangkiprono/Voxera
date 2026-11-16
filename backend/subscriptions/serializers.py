from rest_framework import serializers

from .models import OrganizationSubscription, PaymentIntent, SubscriptionPlan


class OrganizationSubscriptionStatusSerializer(serializers.Serializer):
    subscription = serializers.SerializerMethodField()
    usage = serializers.SerializerMethodField()

    def get_subscription(self, organization):
        try:
            subscription = organization.subscription
        except OrganizationSubscription.DoesNotExist:
            return None
        return OrganizationSubscriptionSerializer(
            subscription, context=self.context
        ).data

    def get_usage(self, organization):
        return {
            "members": organization.memberships.count(),
            "active_polls": organization.polls.filter(status="active").count(),
            "active_surveys": organization.surveys.filter(status="active").count(),
        }


class OrganizationSubscriptionSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source="plan.name", read_only=True)
    plan_code = serializers.CharField(source="plan.code", read_only=True)
    monthly_price_minor = serializers.IntegerField(
        source="plan.monthly_price_minor", read_only=True, allow_null=True
    )
    currency = serializers.CharField(source="plan.currency", read_only=True)
    max_members = serializers.IntegerField(source="plan.max_members", read_only=True)
    max_active_polls = serializers.IntegerField(
        source="plan.max_active_polls", read_only=True
    )
    max_active_surveys = serializers.IntegerField(
        source="plan.max_active_surveys", read_only=True
    )
    member_count = serializers.SerializerMethodField()
    active_poll_count = serializers.SerializerMethodField()
    active_survey_count = serializers.SerializerMethodField()

    class Meta:
        model = OrganizationSubscription
        fields = (
            "plan_name",
            "plan_code",
            "monthly_price_minor",
            "currency",
            "max_members",
            "max_active_polls",
            "max_active_surveys",
            "status",
            "started_at",
            "current_period_ends_at",
            "member_count",
            "active_poll_count",
            "active_survey_count",
        )
        read_only_fields = fields

    def get_member_count(self, subscription):
        return subscription.organization.memberships.count()

    def get_active_poll_count(self, subscription):
        return subscription.organization.polls.filter(status="active").count()

    def get_active_survey_count(self, subscription):
        return subscription.organization.surveys.filter(status="active").count()


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubscriptionPlan
        fields = (
            "id",
            "code",
            "name",
            "monthly_price_minor",
            "currency",
            "max_members",
            "max_active_polls",
            "max_active_surveys",
            "is_active",
        )
        read_only_fields = fields


class CreateCheckoutSerializer(serializers.Serializer):
    plan_id = serializers.IntegerField()

    def validate_plan_id(self, value):
        try:
            plan = SubscriptionPlan.objects.get(pk=value, is_active=True)
        except SubscriptionPlan.DoesNotExist:
            raise serializers.ValidationError("Plan not found or not active.")
        if plan.monthly_price_minor is None:
            raise serializers.ValidationError("This plan does not have a price set.")
        return value


class PaymentIntentSerializer(serializers.ModelSerializer):
    plan_name = serializers.CharField(source="plan.name", read_only=True)
    plan_code = serializers.CharField(source="plan.code", read_only=True)
    amount_display = serializers.SerializerMethodField()

    class Meta:
        model = PaymentIntent
        fields = (
            "id",
            "plan",
            "plan_name",
            "plan_code",
            "amount_minor",
            "currency",
            "amount_display",
            "status",
            "provider_reference",
            "created_at",
            "updated_at",
            "completed_at",
        )
        read_only_fields = fields

    def get_amount_display(self, obj):
        if obj.amount_minor is None:
            return None
        units = obj.amount_minor // 100
        minor = obj.amount_minor % 100
        return f"{obj.currency} {units}.{minor:02d}"
