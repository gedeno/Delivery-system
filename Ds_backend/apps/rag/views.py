
import uuid
import traceback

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

    conversation_id = request.data.get("conversation_id")

    if not question:
        return Response(
            {"error": "Question is required."},
            status=400
        )

    # Create a new conversation ID if one was not provided
    if not conversation_id:
        conversation_id = str(uuid.uuid4())

    try:
        result = async_to_sync(ask_agent)(
            question,
            conversation_id
        )

        return Response({
            "answer": result,
            "conversation_id": conversation_id,
            "sources": []
        })

    except Exception as error:

        # Print the complete error in the Django terminal
        traceback.print_exc()

        return Response(
            {"error": str(error)},
            status=500
        )
