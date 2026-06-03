from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.models.product import Product
from app.schemas.product import ProductCreate, ProductUpdate
from app.core.exceptions import ConflictError, NotFoundError


class ProductRepository:
    def __init__(self, db: Session):
        self.db = db

    def get_all(self, skip: int = 0, limit: int = 100, search: str | None = None) -> list[Product]:
        q = self.db.query(Product)
        if search:
            q = q.filter(Product.name.ilike(f"%{search}%") | Product.sku.ilike(f"%{search}%"))
        return q.offset(skip).limit(limit).all()

    def count(self, search: str | None = None) -> int:
        q = self.db.query(Product)
        if search:
            q = q.filter(Product.name.ilike(f"%{search}%") | Product.sku.ilike(f"%{search}%"))
        return q.count()

    def get_by_id(self, product_id: int) -> Product:
        product = self.db.get(Product, product_id)
        if not product:
            raise NotFoundError("Product", product_id)
        return product

    def create(self, data: ProductCreate) -> Product:
        product = Product(**data.model_dump())
        self.db.add(product)
        try:
            self.db.flush()
        except IntegrityError:
            self.db.rollback()
            raise ConflictError(f"SKU '{data.sku}' already exists")
        return product

    def update(self, product_id: int, data: ProductUpdate) -> Product:
        product = self.get_by_id(product_id)
        for field, value in data.model_dump(exclude_none=True).items():
            setattr(product, field, value)
        try:
            self.db.flush()
        except IntegrityError:
            self.db.rollback()
            raise ConflictError("SKU already exists")
        return product

    def delete(self, product_id: int) -> None:
        product = self.get_by_id(product_id)
        self.db.delete(product)

    def get_low_stock(self, threshold: int = 5) -> list[Product]:
        return self.db.query(Product).filter(Product.quantity <= threshold).all()
