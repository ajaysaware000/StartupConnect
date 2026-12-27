from datetime import date
from typing import Optional

from pydantic import BaseModel, Field


class StartupCreate(BaseModel):
    name: str = Field(..., min_length=2)
    founder: str = Field(..., min_length=2)
    email: str
    phone: Optional[str] = None
    sector: str
    stage: str
    location: str
    establishment_date: Optional[date] = None
    website: Optional[str] = None
    description: str
    document_name: Optional[str] = None


class StartupUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=2)
    founder: Optional[str] = Field(default=None, min_length=2)
    email: Optional[str] = None
    phone: Optional[str] = None
    sector: Optional[str] = None
    stage: Optional[str] = None
    location: Optional[str] = None
    establishment_date: Optional[date] = None
    website: Optional[str] = None
    description: Optional[str] = None
    document_name: Optional[str] = None


class StartupStatusUpdate(BaseModel):
    status: str