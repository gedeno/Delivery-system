
from django.urls import path
from .views import rag_ask

urlpatterns = [
    path("ask/", rag_ask, name="rag-ask"),
]
