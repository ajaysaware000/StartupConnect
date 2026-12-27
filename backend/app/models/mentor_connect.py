from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


# Mentor Request Models

class MentorRequestCreate(BaseModel):
    startup_id: int
    mentor_id: int
    request_message: Optional[str] = None
    focus_area: Optional[str] = None


class MentorRequestUpdate(BaseModel):
    status: str


# Mentor Session Models

class MentorSessionCreate(BaseModel):
    request_id: Optional[int] = None
    startup_id: int
    mentor_id: int
    session_title: str = Field(..., min_length=2)
    session_description: Optional[str] = None
    session_date: datetime
    duration_minutes: int = Field(default=60, gt=0)
    meeting_link: Optional[str] = None
    meeting_location: Optional[str] = None
    status: str = "Scheduled"
    session_notes: Optional[str] = None


class MentorSessionUpdate(BaseModel):
    session_title: Optional[str] = Field(default=None, min_length=2)
    session_description: Optional[str] = None
    session_date: Optional[datetime] = None
    duration_minutes: Optional[int] = Field(default=None, gt=0)
    meeting_link: Optional[str] = None
    meeting_location: Optional[str] = None
    status: Optional[str] = None
    session_notes: Optional[str] = None


# Mentor Feedback Models

class MentorFeedbackCreate(BaseModel):
    session_id: int
    startup_id: int
    mentor_id: int
    rating: int = Field(..., ge=1, le=5)
    comments: Optional[str] = None
    feedback_type: str = "StartupToMentor"


class MentorFeedbackUpdate(BaseModel):
    rating: Optional[int] = Field(default=None, ge=1, le=5)
    comments: Optional[str] = None