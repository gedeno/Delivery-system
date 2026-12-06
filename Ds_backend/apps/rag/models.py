
from django.db import models


class Document(models.Model):
    content = models.TextField()
    source = models.CharField(max_length=100, blank=True)
    source_id = models.PositiveIntegerField(null=True, blank=True)
    embedding = models.JSONField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.source or f"Document {self.id}"
