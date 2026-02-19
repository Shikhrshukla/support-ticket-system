import json
import google.generativeai as genai
from django.conf import settings
from django.db.models import Count, Q, Avg
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from .models import Ticket
from .serializers import TicketSerializer

class TicketListCreateView(APIView):
    def get(self, request):
        tickets = Ticket.objects.all().order_by('-created_at')
        category = request.query_params.get('category')
        priority = request.query_params.get('priority')
        status_param = request.query_params.get('status')
        search = request.query_params.get('search')

        if category:
            tickets = tickets.filter(category=category)
        if priority:
            tickets = tickets.filter(priority=priority)
        if status_param:
            tickets = tickets.filter(status=status_param)
        if search:
            tickets = tickets.filter(Q(title__icontains=search) | Q(description__icontains=search))
        
        serializer = TicketSerializer(tickets, many=True)
        return Response(serializer.data)

    def post(self, request):
        serializer = TicketSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class TicketDetailView(APIView):
    def patch(self, request, pk):
        try:
            ticket = Ticket.objects.get(pk=pk)
        except Ticket.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        
        serializer = TicketSerializer(ticket, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

from django.utils import timezone

class TicketStatsView(APIView):
    def get(self, request):
        stats = Ticket.objects.aggregate(
            total_tickets=Count('id'),
            open_tickets=Count('id', filter=Q(status='open')),
            # Priority breakdown
            low_priority=Count('id', filter=Q(priority='low')),
            medium_priority=Count('id', filter=Q(priority='medium')),
            high_priority=Count('id', filter=Q(priority='high')),
            critical_priority=Count('id', filter=Q(priority='critical')),
            # Category breakdown
            billing_cat=Count('id', filter=Q(category='billing')),
            technical_cat=Count('id', filter=Q(category='technical')),
            account_cat=Count('id', filter=Q(category='account')),
            general_cat=Count('id', filter=Q(category='general')),
        )

        total = stats['total_tickets']
        avg_per_day = 0.0
        if total > 0:
            first_ticket = Ticket.objects.order_by('created_at').first()
            if first_ticket:
                days = (timezone.now() - first_ticket.created_at).days + 1
                avg_per_day = total / days

        return Response({
            "total_tickets": total,
            "open_tickets": stats['open_tickets'],
            "avg_tickets_per_day": round(float(avg_per_day), 2),
            "priority_breakdown": {
                "low": stats['low_priority'],
                "medium": stats['medium_priority'],
                "high": stats['high_priority'],
                "critical": stats['critical_priority']
            },
            "category_breakdown": {
                "billing": stats['billing_cat'],
                "technical": stats['technical_cat'],
                "account": stats['account_cat'],
                "general": stats['general_cat']
            }
        })

class TicketClassifyView(APIView):
    def post(self, request):
        description = request.data.get("description", "")
        if not description:
            return Response({"suggested_category": None, "suggested_priority": None})

        try:
            genai.configure(api_key=settings.GEMINI_API_KEY)
            model = genai.GenerativeModel('gemini-1.5-flash')
            prompt = f"""
You are a support ticket classifier. Given a user's support ticket description, return ONLY a JSON object with two fields:
- "suggested_category": one of "billing", "technical", "account", "general"
- "suggested_priority": one of "low", "medium", "high", "critical"

Base priority on urgency and impact. Base category on the topic.
Return only valid JSON, nothing else. No markdown, no backticks, just raw JSON.

Description: {description}
"""
            response = model.generate_content(prompt)
            text = response.text.replace('```json', '').replace('```', '').strip()
            data = json.loads(text)
            return Response({
                "suggested_category": data.get("suggested_category"),
                "suggested_priority": data.get("suggested_priority")
            })
        except Exception:
            return Response({"suggested_category": None, "suggested_priority": None})
