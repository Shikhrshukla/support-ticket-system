from django.urls import path
from .views import TicketListCreateView, TicketDetailView, TicketStatsView, TicketClassifyView

urlpatterns = [
    path('tickets/', TicketListCreateView.as_view()),
    path('tickets/stats/', TicketStatsView.as_view()),
    path('tickets/classify/', TicketClassifyView.as_view()),
    path('tickets/<int:pk>/', TicketDetailView.as_view()),
]
