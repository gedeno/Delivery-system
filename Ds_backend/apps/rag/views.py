
from asgiref.sync import async_to_sync

from rest_framework.decorators import (
    api_view,
    permission_classes,
    authentication_classes,
)
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from .agent_service import ask_agent


@api_view(["POST"])
@authentication_classes([])
@permission_classes([AllowAny])
def rag_ask(request):

    question = request.data.get("question", "").strip()

    if not question:
        return Response(
            {"error": "Question is required."},
            status=400
        )

    try:
        result = async_to_sync(ask_agent)(question)

        return Response({
            "answer": result,
            "sources": []
        })

    except Exception as error:
        return Response(
            {"error": str(error)},
            status=500
        )
