from typing import Optional

from pydantic import BaseModel, Field


# Mentor Management Models

class MentorCreate(BaseModel):
    full_name: str = Field(..., min_length=2)
    email: str
    phone: Optional[str] = None
    expertise: str
    experience_years: int = Field(default=0, ge=0)
    organization: Optional[str] = None
    designation: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    linkedin_url: Optional[str] = None


class MentorUpdate(BaseModel):
    full_name: Optional[str] = Field(default=None, min_length=2)
    email: Optional[str] = None
    phone: Optional[str] = None
    expertise: Optional[str] = None
    experience_years: Optional[int] = Field(default=None, ge=0)
    organization: Optional[str] = None
    designation: Optional[str] = None
    location: Optional[str] = None
    bio: Optional[str] = None
    linkedin_url: Optional[str] = None


class MentorVerificationUpdate(BaseModel):
    verification_status: str


class MentorAvailabilityUpdate(BaseModel):
    availability_status: str


# Mentor–Startup Matching Models

class MentorStartupMatchCreate(BaseModel):
    mentor_id: int
    startup_id: int
    match_reason: Optional[str] = None


class MentorStartupMatchUpdate(BaseModel):
    status: str
    match_reason: Optional[str] = None


# Mentor Application Models

class MentorApplicationCreate(BaseModel):
    full_name: str = Field(..., min_length=2)
    email: str
    phone: Optional[str] = None
    location: Optional[str] = None
    organization: Optional[str] = None
    designation: Optional[str] = None
    experience_years: int = Field(default=0, ge=0)
    expertise: str
    skills: Optional[str] = None
    linkedin_url: Optional[str] = None
    bio: Optional[str] = None
    profile_file_path: Optional[str] = None
    resume_file_path: Optional[str] = None


class MentorApplicationReview(BaseModel):
    status: str
    rejection_reason: Optional[str] = None


# Mentor Program Assignment Models

class MentorProgramAssignmentCreate(BaseModel):
    mentor_id: int
    program_id: int
    status: str = "Active"


class MentorProgramAssignmentUpdate(BaseModel):
    status: str