from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    PaymentIntentViewSet,
    SubscriptionPlanViewSet,
    SubscriptionViewSet,
)

router = DefaultRouter()
router.register("plans", SubscriptionPlanViewSet, basename="subscription-plan")
router.register(
    r"organizations/(?P<slug>[^/.]+)/payment-intents",
    PaymentIntentViewSet,
    basename="payment-intent",
)
router.register(
    r"organizations/(?P<slug>[^/.]+)/subscription",
    SubscriptionViewSet,
    basename="organization-subscription",
)

urlpatterns = [
    path("", include(router.urls)),
]