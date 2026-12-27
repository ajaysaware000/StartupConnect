from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# Investment Application Models

class InvestmentApplicationCreate(BaseModel):
    startup_id: int
    investor_id: int
    funding_amount: Optional[float] = Field(default=None, ge=0)
    pitch_summary: Optional[str] = None
    business_plan_url: Optional[str] = None


class InvestmentApplicationUpdate(BaseModel):
    funding_amount: Optional[float] = Field(default=None, ge=0)
    pitch_summary: Optional[str] = None
    business_plan_url: Optional[str] = None
    status: Optional[str] = None


# Investment Proposal Models

class InvestmentProposalCreate(BaseModel):
    application_id: int
    proposed_amount: float = Field(..., ge=0)
    equity_percentage: Optional[float] = Field(
        default=None, ge=0, le=100
    )
    proposal_description: Optional[str] = None
    investment_terms: Optional[str] = None
    status: str = "Draft"


class InvestmentProposalUpdate(BaseModel):
    proposed_amount: Optional[float] = Field(default=None, ge=0)
    equity_percentage: Optional[float] = Field(
        default=None, ge=0, le=100
    )
    proposal_description: Optional[str] = None
    investment_terms: Optional[str] = None
    status: Optional[str] = None


# Investor Meeting Models

class InvestorMeetingCreate(BaseModel):
    application_id: int
    meeting_title: str = Field(..., min_length=2)
    meeting_description: Optional[str] = None
    meeting_date: datetime
    duration_minutes: int = Field(default=60, gt=0)
    meeting_link: Optional[str] = None
    meeting_location: Optional[str] = None
    status: str = "Scheduled"
    meeting_notes: Optional[str] = None


class InvestorMeetingUpdate(BaseModel):
    meeting_title: Optional[str] = Field(default=None, min_length=2)
    meeting_description: Optional[str] = None
    meeting_date: Optional[datetime] = None
    duration_minutes: Optional[int] = Field(default=None, gt=0)
    meeting_link: Optional[str] = None
    meeting_location: Optional[str] = None
    status: Optional[str] = None
    meeting_notes: Optional[str] = None


# Investment Update Model

class InvestmentUpdateCreate(BaseModel):
    application_id: int
    new_status: str
    update_notes: Optional[str] = None
    updated_by: Optional[str] = None


# Investment Communication Models

class InvestmentCommunicationCreate(BaseModel):
    application_id: int
    sender_type: str
    communication_type: str
    subject: Optional[str] = None
    message: str = Field(..., min_length=1)


class InvestmentCommunicationUpdate(BaseModel):
    sender_type: Optional[str] = None
    communication_type: Optional[str] = None
    subject: Optional[str] = None
    message: Optional[str] = None