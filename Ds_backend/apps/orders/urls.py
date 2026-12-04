from django.urls import path , include
from rest_framework.routers import DefaultRouter
from .views import AdminOrderfetch, ConstomerOrderfetch, DeliveryOrderfetch, OrderViwSet , CartOrderset ,OwnerOrderfetch 

router = DefaultRouter()
router.register('order',OrderViwSet , basename='createorder')
router.register('cartorder',CartOrderset , basename='cartorder') 
router.register('constomerorderfetch',ConstomerOrderfetch , basename='constomerorderfetch')
router.register('cartorderfetch',OwnerOrderfetch ,basename= 'cartorderfetch') ,
router.register('deliveryorderfetch',DeliveryOrderfetch ,basename= 'deliveryorderfetch') ,
router.register('adminorder',AdminOrderfetch , basename='adminorder') 

urlpatterns =[
    path('',include(router.urls))
]