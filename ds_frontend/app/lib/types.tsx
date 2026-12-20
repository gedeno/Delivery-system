export interface RegisterData{
     id:number;
     first_name:string;
     last_name:string;
     username:string;
     password:string
     email:string;
     role:string;
     phone:string;
     Delivery_status:string;
     is_superuser :boolean;

}
export interface LoginData{
    username:string;
    password:string

}
export interface TokenResponse{
    access:string;
    refresh:string;
}
export interface Menu {
    "Item_name":string;
    "price":number;
    "image":string;
    "description":string;
    "Category":string;
    "id":number;
  
    "is_available": boolean;
    "incart": boolean;
    "restaurants":{
                    id:number;
                    Res_name :string;
                    image:string;
                    address:string;
                    description:string;
                    phone:string;
                    email:string;
                    opening_time:string;
                    closing_time:string;
                    cuisine_type:string;
                    map_logitude:Number;
                    map_latiude:Number;
                    rating:string
                }
}
export interface Restaurant {
    id:number;
    Res_name :string;
    image:string;
    address:string;
    description:string;
    phone:string;
    email:string;
    opening_time:string;
    closing_time:string;
    cuisine_type:string;
    map_logitude:Number;
    map_latiude:Number;
    rating:string
}

export interface User {
  id: number;
  first_name:string;
  last_name:string
  username: string;
  email: string;
  role: string;
  phone:string;
  is_superuser :boolean

}

export interface OrderItem {
    id:number;
    order:Orders;
    menuitem:Menu;
    quantity:number;
}


// app/lib/types.ts  — replace your Orders interface with this
export interface Orders {
    id: number;
    customer: User;
    restaurants: Restaurant;
    status: string;
    total_amount: number;
    restaurant: Restaurant;
    orderItems: OrderItem[];
    delivery_address: string;

    ordered_at: string;
    confirmed_at: string | null;
    preparing_at: string | null;
    on_the_way_at: string | null;
    delivered_at: string | null;
    updated_at: string;

    estimated_delivery_time: string | null;
}
export interface CartItem {
    id: number;
    menu_item: Menu;
    cart: Cart;
    quantity: number;
}

export interface Cart {
    id: number;
    user: number;
    items?: CartItem[];
}
