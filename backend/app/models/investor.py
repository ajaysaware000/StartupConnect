from typing import Optional

from pydantic import BaseModel, Field


# Investor Management Models

class InvestorCreate(BaseModel):
    full_name: str = Field(..., min_length=2)
    email: str
    phone: Optional[str] = None
    organization: Optional[str] = None
    designation: Optional[str] = None
    investor_type: Optional[str] = None
    investment_focus: Optional[str] = None
    min_investment: Optional[float] = Field(default=None, ge=0)
    max_investment: Optional[float] = Field(default=None, ge=0)
    preferred_stage: Optional[str] = None
    preferred_sector: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None
    linkedin_url: Optional[str] = None
    bio: Optional[str] = None


class InvestorUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2)
    email: Optional[str] = None
    phone: Optional[str] = None
    organization: Optional[str] = None
    designation: Optional[str] = None
    investor_type: Optional[str] = None
    investment_focus: Optional[str] = None
    min_investment: Optional[float] = Field(default=None, ge=0)
    max_investment: Optional[float] = Field(default=None, ge=0)
    preferred_stage: Optional[str] = None
    preferred_sector: Optional[str] = None
    location: Optional[str] = None
    website: Optional[str] = None
    linkedin_url: Optional[str] = None
    bio: Optional[str] = None


class InvestorVerificationUpdate(BaseModel):
    verification_status: str


class InvestorAvailabilityUpdate(BaseModel):
    availability_status: str