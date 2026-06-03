from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from app.core.database import get_db
from app.services.customer_service import CustomerService
from app.schemas.customer import CustomerCreate, CustomerResponse
from app.schemas.common import Paginated

router = APIRouter(prefix="/customers", tags=["customers"])


def get_service(db: Session = Depends(get_db)) -> CustomerService:
    return CustomerService(db)


@router.get("", response_model=Paginated[CustomerResponse])
def list_customers(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    search: str | None = Query(None),
    service: CustomerService = Depends(get_service),
):
    return service.get_all(skip, limit, search)


@router.get("/{customer_id}", response_model=CustomerResponse)
def get_customer(customer_id: int, service: CustomerService = Depends(get_service)):
    return service.get_by_id(customer_id)


@router.post("", response_model=CustomerResponse, status_code=201)
def create_customer(data: CustomerCreate, service: CustomerService = Depends(get_service)):
    return service.create(data)


@router.delete("/{customer_id}", status_code=204)
def delete_customer(customer_id: int, service: CustomerService = Depends(get_service)):
    service.delete(customer_id)
