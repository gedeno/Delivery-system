
import logging

from django.db.models.signals import post_save, post_delete
from django.dispatch import receiver
from django.db import transaction

from apps.restaurants.models import Menu_item, Restaurants
from apps.rag.models import Document

logger = logging.getLogger(__name__)


def sync_menu_item_after_commit(item_id):
    from apps.rag.services import sync_menu_item_document

    try:
        sync_menu_item_document(item_id)
    except Exception:
        logger.exception(
            "RAG synchronization failed for menu item %s",
            item_id,
        )


@receiver(post_save, sender=Menu_item)
def menu_item_saved(sender, instance, **kwargs):
    item_id = instance.pk

    transaction.on_commit(
        lambda: sync_menu_item_after_commit(item_id)
    )


@receiver(post_delete, sender=Menu_item)
def menu_item_deleted(sender, instance, **kwargs):
    Document.objects.filter(
        source="menu_item",
        source_id=instance.pk,
    ).delete()

    from apps.rag.llama_service import create_rag_index
    create_rag_index.cache_clear()


@receiver(post_save, sender=Restaurants)
def restaurant_saved(sender, instance, **kwargs):
    item_ids = list(
        Menu_item.objects.filter(
            restaurant_id=instance.pk
        ).values_list("id", flat=True)
    )

    for item_id in item_ids:
        transaction.on_commit(
            lambda pk=item_id: sync_menu_item_after_commit(pk)
        )
