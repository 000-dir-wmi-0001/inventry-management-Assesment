from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.order_service import OrderService
from app.schemas.order import OrderCreate, OrderResponse
from app.schemas.common import Paginated

router = APIRouter(prefix="/orders", tags=["orders"])


def get_service(db: Session = Depends(get_db)) -> OrderService:
    return OrderService(db)


@router.get("", response_model=Paginated[OrderResponse])
def list_orders(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    service: OrderService = Depends(get_service),
):
    return service.get_all(skip, limit)


@router.get("/{order_id}", response_model=OrderResponse)
def get_order(order_id: int, service: OrderService = Depends(get_service)):
    return service.get_by_id(order_id)


@router.post("", response_model=OrderResponse, status_code=201)
def create_order(data: OrderCreate, service: OrderService = Depends(get_service)):
    return service.create(data)


@router.delete("/{order_id}", status_code=204)
def delete_order(order_id: int, service: OrderService = Depends(get_service)):
    service.delete(order_id)
