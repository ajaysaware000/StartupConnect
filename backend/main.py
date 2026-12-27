
import os
from datetime import date, datetime, timezone
from typing import Optional
from pydantic import BaseModel, Field

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client


# ==========================================================
# 1. ENVIRONMENT CONFIGURATION
# ==========================================================

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SECRET_KEY = os.getenv("SUPABASE_SECRET_KEY")

if not SUPABASE_URL or not SUPABASE_SECRET_KEY:
    raise RuntimeError(
        "SUPABASE_URL or SUPABASE_SECRET_KEY is missing in backend/.env"
    )

supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_SECRET_KEY
)


# ==========================================================
# 2. FASTAPI APPLICATION
# ==========================================================

app = FastAPI(
    title="StartupConnect API",
    description="AI-Enabled Digital Facilitation Platform",
    version="4.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"]
)


# ==========================================================
# 3. COMMON HELPERS
# ==========================================================

def current_timestamp():
    return datetime.now(timezone.utc).isoformat()


def get_record(table, record_id, message):
    result = (
        supabase.table(table)
        .select("*")
        .eq("id", record_id)
        .execute()
    )

    if not result.data:
        raise HTTPException(status_code=404, detail=message)

    return result.data[0]


def create_record(table, data, message):
    result = supabase.table(table).insert(data).execute()

    if not result.data:
        raise HTTPException(status_code=500, detail=message)

    return result.data[0]


def update_record(table, record_id, data, message):
    result = (
        supabase.table(table)
        .update(data)
        .eq("id", record_id)
        .execute()
    )

    if not result.data:
        raise HTTPException(status_code=404, detail=message)

    return result.data[0]


def delete_record(table, record_id, message):
    existing = get_record(table, record_id, message)

    supabase.table(table).delete().eq("id", record_id).execute()

    return existing


def handle_error(message, error):
    raise HTTPException(
        status_code=500,
        detail=f"{message}: {str(error)}"
    )


# ==========================================================
# 4. STARTUP MODELS
# ==========================================================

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


# ==========================================================
# 5. MENTOR MODELS
# ==========================================================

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

# ==========================================================
# MENTOR-STARTUP MATCHING MODELS
# ==========================================================

class MentorStartupMatchCreate(BaseModel):
    mentor_id: int
    startup_id: int
    match_reason: Optional[str] = None


class MentorStartupMatchUpdate(BaseModel):
    status: str
    match_reason: Optional[str] = None
# ==========================================================
# MENTOR APPLICATION MODELS
# ==========================================================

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


# ==========================================================
# INCUBATOR MODELS
# ==========================================================

class IncubatorCreate(BaseModel):
    name: str = Field(..., min_length=2)
    description: Optional[str] = None
    location: Optional[str] = None
    status: str = "Active"


# ==========================================================
# MENTOR PROGRAM ASSIGNMENT MODELS
# ==========================================================

class MentorProgramAssignmentCreate(BaseModel):
    mentor_id: int
    program_id: int
    status: str = "Active"


class MentorProgramAssignmentUpdate(BaseModel):
    status: str


# ==========================================================
# 6. INVESTOR MANAGEMENT MODELS
# ==========================================================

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


# ==========================================================
# 7. MENTOR CONNECT MODELS
# ==========================================================

class MentorRequestCreate(BaseModel):
    startup_id: int
    mentor_id: int
    request_message: Optional[str] = None
    focus_area: Optional[str] = None


class MentorRequestUpdate(BaseModel):
    status: str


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


# ==========================================================
# 8. INVESTOR CONNECT MODELS
# ==========================================================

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


class InvestmentProposalCreate(BaseModel):
    application_id: int
    proposed_amount: float = Field(..., ge=0)
    equity_percentage: Optional[float] = Field(default=None, ge=0, le=100)
    proposal_description: Optional[str] = None
    investment_terms: Optional[str] = None
    status: str = "Draft"


class InvestmentProposalUpdate(BaseModel):
    proposed_amount: Optional[float] = Field(default=None, ge=0)
    equity_percentage: Optional[float] = Field(default=None, ge=0, le=100)
    proposal_description: Optional[str] = None
    investment_terms: Optional[str] = None
    status: Optional[str] = None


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


class InvestmentUpdateCreate(BaseModel):
    application_id: int
    new_status: str
    update_notes: Optional[str] = None
    updated_by: Optional[str] = None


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


# ==========================================================
# PROGRAMS & ACTIVITIES MODELS
# ==========================================================

class ProgramCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=200)
    program_type: str
    description: Optional[str] = None
    start_date: date
    end_date: Optional[date] = None
    location: Optional[str] = None
    capacity: Optional[int] = Field(default=None, gt=0)
    status: str = "Upcoming"
    incubator_id: Optional[int] = None


class ProgramUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=2, max_length=200)
    program_type: Optional[str] = None
    description: Optional[str] = None
    start_date: Optional[date] = None
    end_date: Optional[date] = None
    location: Optional[str] = None
    capacity: Optional[int] = Field(default=None, gt=0)
    status: Optional[str] = None
    incubator_id: Optional[int] = None

# ==========================================
# STARTUP PROGRESS MODELS
# ==========================================

class StartupProgressCreate(BaseModel):
    startup_id: Optional[int] = None
    startup_name: str = Field(..., min_length=2, max_length=200)
    sector: Optional[str] = None
    current_goal: str = Field(..., min_length=2, max_length=255)
    progress_percentage: int = Field(default=0, ge=0, le=100)
    status: str = "Not Started"
    deadline: Optional[date] = None


class StartupProgressUpdate(BaseModel):
    startup_id: Optional[int] = None
    startup_name: Optional[str] = Field(
        default=None, min_length=2, max_length=200
    )
    sector: Optional[str] = None
    current_goal: Optional[str] = Field(
        default=None, min_length=2, max_length=255
    )
    progress_percentage: Optional[int] = Field(
        default=None, ge=0, le=100
    )
    status: Optional[str] = None
    deadline: Optional[date] = None


# ==========================================
# STARTUP MILESTONE MODELS
# ==========================================

class StartupMilestoneCreate(BaseModel):
    progress_id: int
    milestone_title: str = Field(
        ..., min_length=2, max_length=200
    )
    description: Optional[str] = None
    target_date: Optional[date] = None
    completion_date: Optional[date] = None
    status: str = "Pending"


class StartupMilestoneUpdate(BaseModel):
    milestone_title: Optional[str] = Field(
        default=None, min_length=2, max_length=200
    )
    description: Optional[str] = None
    target_date: Optional[date] = None
    completion_date: Optional[date] = None
    status: Optional[str] = None

# ==========================================================
# 9. ROOT AND HEALTH
# ==========================================================

@app.get("/")
def home():
    return {
        "message": "Welcome to StartupConnect API",
        "status": "Running",
        "version": "4.0.0"
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "project": "StartupConnect"
    }


@app.get("/db-test")
def test_database_connection():
    try:
        result = (
            supabase.table("startups")
            .select("id")
            .limit(1)
            .execute()
        )

        return {
            "status": "success",
            "message": "FastAPI successfully connected to Supabase.",
            "table": "startups",
            "database_query_successful": True,
            "records_found": len(result.data)
        }

    except Exception as error:
        handle_error("Supabase database test failed", error)


# ==========================================================
# 10. STARTUP MANAGEMENT
# ==========================================================

@app.post("/startups", status_code=201)
def create_startup(startup: StartupCreate):
    try:
        data = startup.model_dump(exclude_none=True)
        data["status"] = "Pending"

        record = create_record(
            "startups",
            data,
            "Startup registration failed."
        )

        return {
            "status": "success",
            "message": "Startup registered successfully.",
            "startup": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Startup registration failed", error)


@app.get("/startups")
def get_startups():
    try:
        result = (
            supabase.table("startups")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "startups": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve startups", error)


@app.get("/startups/{startup_id}")
def get_startup(startup_id: int):
    try:
        startup = get_record(
            "startups", startup_id, "Startup not found."
        )
        return {"status": "success", "startup": startup}

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve startup", error)


@app.put("/startups/{startup_id}")
def update_startup(startup_id: int, startup: StartupUpdate):
    try:
        data = startup.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No startup information provided for update."
            )

        data["updated_at"] = current_timestamp()

        record = update_record(
            "startups", startup_id, data, "Startup not found."
        )

        return {
            "status": "success",
            "message": "Startup details updated successfully.",
            "startup": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update startup", error)


@app.put("/startups/{startup_id}/status")
def update_startup_status(
    startup_id: int,
    update: StartupStatusUpdate
):
    allowed = ["Pending", "Approved", "Under Review", "Rejected"]

    if update.status not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Invalid startup status."
        )

    try:
        record = update_record(
            "startups",
            startup_id,
            {
                "status": update.status,
                "updated_at": current_timestamp()
            },
            "Startup not found."
        )

        return {
            "status": "success",
            "message": "Startup status updated successfully.",
            "startup": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update startup status", error)


@app.delete("/startups/{startup_id}")
def delete_startup(startup_id: int):
    try:
        existing = delete_record(
            "startups", startup_id, "Startup not found."
        )

        return {
            "status": "success",
            "message": "Startup deleted successfully.",
            "deleted_startup": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete startup", error)


# ==========================================================
# 11. MENTOR MANAGEMENT
# ==========================================================

@app.post("/mentors", status_code=201)
def create_mentor(mentor: MentorCreate):
    try:
        record = create_record(
            "mentors",
            mentor.model_dump(exclude_none=True),
            "Mentor registration failed."
        )

        return {
            "status": "success",
            "message": "Mentor registered successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Mentor registration failed", error)


@app.get("/mentors")
def get_mentors():
    try:
        result = (
            supabase.table("mentors")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "mentors": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve mentors", error)


@app.get("/mentors/{mentor_id}")
def get_mentor(mentor_id: int):
    try:
        mentor = get_record(
            "mentors", mentor_id, "Mentor not found."
        )
        return {"status": "success", "mentor": mentor}

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor", error)


@app.put("/mentors/{mentor_id}")
def update_mentor(mentor_id: int, mentor: MentorUpdate):
    try:
        data = mentor.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No mentor information provided."
            )

        data["updated_at"] = current_timestamp()

        record = update_record(
            "mentors", mentor_id, data, "Mentor not found."
        )

        return {
            "status": "success",
            "message": "Mentor updated successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor", error)


@app.delete("/mentors/{mentor_id}")
def delete_mentor(mentor_id: int):
    try:
        existing = delete_record(
            "mentors", mentor_id, "Mentor not found."
        )

        return {
            "status": "success",
            "message": "Mentor deleted successfully.",
            "deleted_mentor": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor", error)


@app.put("/mentors/{mentor_id}/verification")
def update_mentor_verification(
    mentor_id: int,
    update: MentorVerificationUpdate
):
    if update.verification_status not in [
        "Pending", "Verified", "Rejected"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid verification status."
        )

    try:
        record = update_record(
            "mentors",
            mentor_id,
            {
                "verification_status": update.verification_status,
                "updated_at": current_timestamp()
            },
            "Mentor not found."
        )

        return {
            "status": "success",
            "message": "Mentor verification updated successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor verification", error)


@app.put("/mentors/{mentor_id}/availability")
def update_mentor_availability(
    mentor_id: int,
    update: MentorAvailabilityUpdate
):
    if update.availability_status not in [
        "Available", "Busy", "Unavailable"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid availability status."
        )

    try:
        record = update_record(
            "mentors",
            mentor_id,
            {
                "availability_status": update.availability_status,
                "updated_at": current_timestamp()
            },
            "Mentor not found."
        )

        return {
            "status": "success",
            "message": "Mentor availability updated successfully.",
            "mentor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor availability", error)

# ==========================================================
# MENTOR-STARTUP MATCHING
# ==========================================================

@app.post("/mentor-startup-matches", status_code=201)
def create_mentor_startup_match(
    match: MentorStartupMatchCreate
):
    try:
        # Check whether mentor exists
        mentor = get_record(
            "mentors",
            match.mentor_id,
            "Mentor not found."
        )

        # Check whether startup exists
        startup = get_record(
            "startups",
            match.startup_id,
            "Startup not found."
        )

        # Check mentor verification
        if mentor.get("verification_status") != "Verified":
            raise HTTPException(
                status_code=400,
                detail="Only verified mentors can be assigned."
            )

        # Check mentor availability
        if mentor.get("availability_status") == "Unavailable":
            raise HTTPException(
                status_code=400,
                detail="This mentor is currently unavailable."
            )

        # Prevent duplicate active matches
        existing = (
            supabase.table("mentor_startup_matches")
            .select("*")
            .eq("mentor_id", match.mentor_id)
            .eq("startup_id", match.startup_id)
            .eq("status", "Active")
            .execute()
        )

        if existing.data:
            raise HTTPException(
                status_code=409,
                detail="This mentor is already assigned to this startup."
            )

        data = {
            "mentor_id": match.mentor_id,
            "startup_id": match.startup_id,
            "match_reason": match.match_reason,
            "status": "Active"
        }

        record = create_record(
            "mentor_startup_matches",
            data,
            "Mentor-startup matching failed."
        )

        return {
            "status": "success",
            "message": "Mentor assigned to startup successfully.",
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not assign mentor to startup",
            error
        )       
@app.get("/mentor-startup-matches")
def get_mentor_startup_matches(
    mentor_id: Optional[int] = None,
    startup_id: Optional[int] = None,
    status: Optional[str] = None
):
    try:
        query = (
            supabase.table("mentor_startup_matches")
            .select("*")
            .order("created_at", desc=True)
        )

        if mentor_id is not None:
            query = query.eq("mentor_id", mentor_id)

        if startup_id is not None:
            query = query.eq("startup_id", startup_id)

        if status is not None:
            query = query.eq("status", status)

        result = query.execute()

        return {
            "status": "success",
            "total": len(result.data),
            "matches": result.data
        }

    except Exception as error:
        handle_error(
            "Could not retrieve mentor-startup matches",
            error
        )
@app.get("/mentor-startup-matches/{match_id}")
def get_mentor_startup_match(match_id: int):
    try:
        record = get_record(
            "mentor_startup_matches",
            match_id,
            "Mentor-startup match not found."
        )

        return {
            "status": "success",
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not retrieve mentor-startup match",
            error
        )
@app.put("/mentor-startup-matches/{match_id}")
def update_mentor_startup_match(
    match_id: int,
    match: MentorStartupMatchUpdate
):
    try:
        if match.status not in ["Active", "Completed"]:
            raise HTTPException(
                status_code=400,
                detail="Status must be Active or Completed."
            )

        get_record(
            "mentor_startup_matches",
            match_id,
            "Mentor-startup match not found."
        )

        data = {
            "status": match.status,
            "updated_at": current_timestamp(),
            "ended_at": (
                current_timestamp()
                if match.status == "Completed"
                else None
            )
        }

        if match.match_reason is not None:
            data["match_reason"] = match.match_reason

        record = update_record(
            "mentor_startup_matches",
            match_id,
            data,
            "Mentor-startup match not found."
        )

        return {
            "status": "success",
            "message": "Mentor-startup match updated successfully.",
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not update mentor-startup match",
            error
        )  
# ==========================================================
# DELETE MENTOR-STARTUP MATCH (SOFT DELETE)
# ==========================================================

@app.delete("/mentor-startup-matches/{match_id}")
def delete_mentor_startup_match(match_id: int):
    try:
        # Check whether the match exists
        existing = get_record(
            "mentor_startup_matches",
            match_id,
            "Mentor-startup match not found."
        )

        # Already completed matches do not need deletion
        if existing["status"] == "Completed":
            raise HTTPException(
                status_code=409,
                detail="This match is already completed."
            )

        now = current_timestamp()

        # Mark the match as completed instead of deleting it
        record = update_record(
            "mentor_startup_matches",
            match_id,
            {
                "status": "Completed",
                "ended_at": now,
                "updated_at": now
            },
            "Mentor-startup match not found."
        )

        return {
            "status": "success",
            "message": "Mentor-startup match removed from active matches. History preserved.",
            "match": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not remove mentor-startup match",
            error
        )      
# ==========================================================
# 12. INVESTOR MANAGEMENT
# ==========================================================

@app.post("/investors", status_code=201)
def create_investor(investor: InvestorCreate):
    try:
        data = investor.model_dump(exclude_none=True)

        minimum = data.get("min_investment")
        maximum = data.get("max_investment")

        if (
            minimum is not None
            and maximum is not None
            and minimum > maximum
        ):
            raise HTTPException(
                status_code=400,
                detail="Minimum investment cannot exceed maximum investment."
            )

        data["verification_status"] = "Pending"
        data["availability_status"] = "Available"

        record = create_record(
            "investors",
            data,
            "Investor registration failed."
        )

        return {
            "status": "success",
            "message": "Investor registered successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Investor registration failed", error)


@app.get("/investors")
def get_investors():
    try:
        result = (
            supabase.table("investors")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "investors": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve investors", error)


@app.get("/investors/{investor_id}")
def get_investor(investor_id: int):
    try:
        investor = get_record(
            "investors", investor_id, "Investor not found."
        )
        return {"status": "success", "investor": investor}

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve investor", error)


@app.put("/investors/{investor_id}")
def update_investor(
    investor_id: int,
    investor: InvestorUpdate
):
    try:
        existing = get_record(
            "investors", investor_id, "Investor not found."
        )

        data = investor.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No investor information provided for update."
            )

        minimum = data.get(
            "min_investment", existing.get("min_investment")
        )
        maximum = data.get(
            "max_investment", existing.get("max_investment")
        )

        if (
            minimum is not None
            and maximum is not None
            and minimum > maximum
        ):
            raise HTTPException(
                status_code=400,
                detail="Minimum investment cannot exceed maximum investment."
            )

        data["updated_at"] = current_timestamp()

        record = update_record(
            "investors", investor_id, data, "Investor not found."
        )

        return {
            "status": "success",
            "message": "Investor details updated successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investor", error)


@app.delete("/investors/{investor_id}")
def delete_investor(investor_id: int):
    try:
        existing = delete_record(
            "investors", investor_id, "Investor not found."
        )

        return {
            "status": "success",
            "message": "Investor deleted successfully.",
            "deleted_investor": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete investor", error)


@app.put("/investors/{investor_id}/verification")
def update_investor_verification(
    investor_id: int,
    update: InvestorVerificationUpdate
):
    if update.verification_status not in [
        "Pending", "Verified", "Rejected"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid investor verification status."
        )

    try:
        record = update_record(
            "investors",
            investor_id,
            {
                "verification_status": update.verification_status,
                "updated_at": current_timestamp()
            },
            "Investor not found."
        )

        return {
            "status": "success",
            "message": "Investor verification updated successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investor verification", error)


@app.put("/investors/{investor_id}/availability")
def update_investor_availability(
    investor_id: int,
    update: InvestorAvailabilityUpdate
):
    if update.availability_status not in [
        "Available", "Busy", "Unavailable"
    ]:
        raise HTTPException(
            status_code=400,
            detail="Invalid investor availability status."
        )

    try:
        record = update_record(
            "investors",
            investor_id,
            {
                "availability_status": update.availability_status,
                "updated_at": current_timestamp()
            },
            "Investor not found."
        )

        return {
            "status": "success",
            "message": "Investor availability updated successfully.",
            "investor": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investor availability", error)


# ==========================================================
# MENTOR PROGRAM ASSIGNMENTS
# ==========================================================

@app.post("/mentor-program-assignments", status_code=201)
def create_mentor_program_assignment(
    assignment: MentorProgramAssignmentCreate
):
    try:
        # Validate mentor
        get_record(
            "mentors",
            assignment.mentor_id,
            "Mentor not found"
        )

        # Validate program
        get_record(
            "programs",
            assignment.program_id,
            "Program not found"
        )

        if assignment.status not in ["Active", "Old"]:
            raise HTTPException(
                status_code=400,
                detail="Status must be Active or Old"
            )

        # Prevent duplicate active assignment
        existing = (
            supabase.table("mentor_program_assignments")
            .select("*")
            .eq("mentor_id", assignment.mentor_id)
            .eq("program_id", assignment.program_id)
            .eq("status", "Active")
            .execute()
        )

        if existing.data and assignment.status == "Active":
            raise HTTPException(
                status_code=409,
                detail="This mentor already has an active assignment to this program"
            )

        data = {
            "mentor_id": assignment.mentor_id,
            "program_id": assignment.program_id,
            "status": assignment.status,
            "assigned_at": current_timestamp(),
            "ended_at": (
                current_timestamp()
                if assignment.status == "Old"
                else None
            ),
            "created_at": current_timestamp(),
            "updated_at": current_timestamp()
        }

        created = create_record(
            "mentor_program_assignments",
            data,
            "Unable to create mentor assignment"
        )

        return {
            "status": "success",
            "message": "Mentor assigned to program successfully",
            "assignment": created
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Create mentor assignment failed", error)


@app.get("/mentor-program-assignments")
def get_mentor_program_assignments(
    mentor_id: Optional[int] = None,
    program_id: Optional[int] = None,
    status: Optional[str] = None
):
    try:
        query = (
            supabase.table("mentor_program_assignments")
            .select("*")
        )

        if mentor_id is not None:
            query = query.eq("mentor_id", mentor_id)

        if program_id is not None:
            query = query.eq("program_id", program_id)

        if status is not None:
            if status not in ["Active", "Old"]:
                raise HTTPException(
                    status_code=400,
                    detail="Status must be Active or Old"
                )

            query = query.eq("status", status)

        result = query.order(
            "created_at",
            desc=True
        ).execute()

        return {
            "status": "success",
            "total": len(result.data or []),
            "assignments": result.data or []
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Get mentor assignments failed", error)


@app.put("/mentor-program-assignments/{assignment_id}")
def update_mentor_program_assignment(
    assignment_id: int,
    assignment: MentorProgramAssignmentUpdate
):
    try:
        if assignment.status not in ["Active", "Old"]:
            raise HTTPException(
                status_code=400,
                detail="Status must be Active or Old"
            )

        existing = get_record(
            "mentor_program_assignments",
            assignment_id,
            "Mentor assignment not found"
        )

        update_data = {
            "status": assignment.status,
            "updated_at": current_timestamp()
        }

        if assignment.status == "Old":
            update_data["ended_at"] = current_timestamp()
        else:
            update_data["ended_at"] = None

        updated = update_record(
            "mentor_program_assignments",
            assignment_id,
            update_data,
            "Mentor assignment not found"
        )

        return {
            "status": "success",
            "message": "Mentor assignment updated successfully",
            "assignment": updated
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Update mentor assignment failed", error)


@app.delete("/mentor-program-assignments/{assignment_id}")
def delete_mentor_program_assignment(assignment_id: int):
    try:
        deleted = delete_record(
            "mentor_program_assignments",
            assignment_id,
            "Mentor assignment not found"
        )

        return {
            "status": "success",
            "message": "Mentor assignment deleted successfully",
            "assignment": deleted
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Delete mentor assignment failed", error)


# ==========================================================
# MENTOR APPLICATION MANAGEMENT
# ==========================================================

@app.post("/mentor-applications", status_code=201)
def create_mentor_application(
    application: MentorApplicationCreate
):
    try:
        data = application.model_dump(exclude_none=True)

        # Check whether an application already exists
        existing = (
            supabase.table("mentor_applications")
            .select("id,status")
            .eq("email", data["email"])
            .in_("status", ["Pending", "Approved"])
            .execute()
        )

        if existing.data:
            raise HTTPException(
                status_code=409,
                detail="A pending or approved application already exists for this email."
            )

        data["status"] = "Pending"

        record = create_record(
            "mentor_applications",
            data,
            "Mentor application submission failed."
        )

        return {
            "status": "success",
            "message": "Mentor application submitted successfully.",
            "application": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not submit mentor application",
            error
        )


@app.get("/mentor-applications")
def get_mentor_applications(
    status: Optional[str] = None
):
    try:
        query = (
            supabase.table("mentor_applications")
            .select("*")
        )

        if status:
            allowed_statuses = [
                "Pending", "Approved", "Rejected"
            ]

            if status not in allowed_statuses:
                raise HTTPException(
                    status_code=400,
                    detail="Invalid application status."
                )

            query = query.eq("status", status)

        result = (
            query.order("submitted_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "applications": result.data
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not retrieve mentor applications",
            error
        )


@app.get("/mentor-applications/{application_id}")
def get_mentor_application(application_id: int):
    try:
        application = get_record(
            "mentor_applications",
            application_id,
            "Mentor application not found."
        )

        return {
            "status": "success",
            "application": application
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not retrieve mentor application",
            error
        )


@app.put("/mentor-applications/{application_id}/review")
def review_mentor_application(
    application_id: int,
    review: MentorApplicationReview
):
    try:
        if review.status not in ["Approved", "Rejected"]:
            raise HTTPException(
                status_code=400,
                detail="Status must be Approved or Rejected."
            )

        application = get_record(
            "mentor_applications",
            application_id,
            "Mentor application not found."
        )

        if application["status"] != "Pending":
            raise HTTPException(
                status_code=409,
                detail="This application has already been reviewed."
            )

        now = current_timestamp()

        # Reject application
        if review.status == "Rejected":

            if not review.rejection_reason or not review.rejection_reason.strip():
                raise HTTPException(
                    status_code=400,
                    detail="Please provide a rejection reason."
                )

            updated = update_record(
                "mentor_applications",
                application_id,
                {
                    "status": "Rejected",
                    "rejection_reason": review.rejection_reason.strip(),
                    "reviewed_at": now,
                    "updated_at": now
                },
                "Application not found."
            )

            return {
                "status": "success",
                "message": "Mentor application rejected.",
                "application": updated
            }

        # Approve application:
        # Reuse an existing mentor with the same email if present.
        existing_mentor = (
            supabase.table("mentors")
            .select("*")
            .eq("email", application["email"])
            .limit(1)
            .execute()
        )

        if existing_mentor.data:
            mentor = existing_mentor.data[0]
        else:
            mentor_data = {
                "full_name": application["full_name"],
                "email": application["email"],
                "phone": application.get("phone"),
                "expertise": application["expertise"],
                "experience_years": application["experience_years"],
                "organization": application.get("organization"),
                "designation": application.get("designation"),
                "location": application.get("location"),
                "bio": application.get("bio"),
                "linkedin_url": application.get("linkedin_url"),
                "availability_status": "Available",
                "verification_status": "Verified"
            }

            mentor_result = (
                supabase.table("mentors")
                .insert(mentor_data)
                .execute()
            )

            if not mentor_result.data:
                raise HTTPException(
                    status_code=500,
                    detail="Could not create the mentor record."
                )

            mentor = mentor_result.data[0]

        updated = update_record(
            "mentor_applications",
            application_id,
            {
                "status": "Approved",
                "approved_mentor_id": mentor["id"],
                "reviewed_at": now,
                "updated_at": now
            },
            "Application not found."
        )

        return {
            "status": "success",
            "message": "Mentor application approved successfully.",
            "application": updated,
            "mentor": mentor
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not review mentor application",
            error
        )

# ==========================================================
# 13. MENTOR REQUESTS
# ==========================================================

@app.post("/mentor-requests", status_code=201)
def create_mentor_request(request: MentorRequestCreate):
    try:
        get_record(
            "startups", request.startup_id, "Startup not found."
        )

        mentor = get_record(
            "mentors", request.mentor_id, "Mentor not found."
        )

        if mentor.get("verification_status") != "Verified":
            raise HTTPException(
                status_code=400,
                detail="Only verified mentors can receive requests."
            )

        if mentor.get("availability_status") == "Unavailable":
            raise HTTPException(
                status_code=400,
                detail="This mentor is currently unavailable."
            )

        record = create_record(
            "mentor_requests",
            request.model_dump(exclude_none=True),
            "Mentor request creation failed."
        )

        return {
            "status": "success",
            "message": "Mentor request submitted successfully.",
            "mentor_request": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create mentor request", error)


@app.get("/mentor-requests")
def get_mentor_requests():
    try:
        result = (
            supabase.table("mentor_requests")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "mentor_requests": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve mentor requests", error)


@app.get("/mentor-requests/{request_id}")
def get_mentor_request(request_id: int):
    try:
        record = get_record(
            "mentor_requests",
            request_id,
            "Mentor request not found."
        )
        return {"status": "success", "mentor_request": record}

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor request", error)


@app.put("/mentor-requests/{request_id}")
def update_mentor_request(
    request_id: int,
    update: MentorRequestUpdate
):
    allowed = [
        "Pending", "Approved", "Rejected", "Completed", "Cancelled"
    ]

    if update.status not in allowed:
        raise HTTPException(
            status_code=400,
            detail="Invalid mentor request status."
        )

    try:
        data = {
            "status": update.status,
            "updated_at": current_timestamp()
        }

        if update.status in ["Approved", "Rejected"]:
            data["reviewed_at"] = current_timestamp()

        record = update_record(
            "mentor_requests",
            request_id,
            data,
            "Mentor request not found."
        )

        return {
            "status": "success",
            "message": f"Mentor request {update.status.lower()} successfully.",
            "mentor_request": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor request", error)


@app.delete("/mentor-requests/{request_id}")
def delete_mentor_request(request_id: int):
    try:
        existing = delete_record(
            "mentor_requests",
            request_id,
            "Mentor request not found."
        )

        return {
            "status": "success",
            "message": "Mentor request deleted successfully.",
            "deleted_request": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor request", error)


# ==========================================================
# 14. MENTOR SESSIONS
# ==========================================================


@app.post("/mentor-sessions", status_code=201)
def create_mentor_session(session: MentorSessionCreate):
    try:
        get_record(
            "startups", session.startup_id, "Startup not found."
        )

        get_record(
            "mentors", session.mentor_id, "Mentor not found."
        )

        if session.status not in [
            "Scheduled", "Completed", "Cancelled"
        ]:
            raise HTTPException(
                status_code=400,
                detail="Invalid session status."
            )

        if session.request_id is not None:
            request = get_record(
                "mentor_requests",
                session.request_id,
                "Mentor request not found."
            )

            if request["startup_id"] != session.startup_id:
                raise HTTPException(
                    status_code=400,
                    detail="Session startup does not match the mentor request."
                )

            if request["mentor_id"] != session.mentor_id:
                raise HTTPException(
                    status_code=400,
                    detail="Session mentor does not match the mentor request."
                )

            if request["status"] != "Approved":
                raise HTTPException(
                    status_code=400,
                    detail="Only approved mentor requests can be scheduled."
                )

        record = create_record(
            "mentor_sessions",
            session.model_dump(exclude_none=True),
            "Mentor session creation failed."
        )

        return {
            "status": "success",
            "message": "Mentor session scheduled successfully.",
            "mentor_session": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not schedule mentor session", error)


@app.get("/mentor-sessions")
def get_mentor_sessions():
    try:
        result = (
            supabase.table("mentor_sessions")
            .select("*")
            .order("session_date", desc=False)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "mentor_sessions": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve mentor sessions", error)


@app.get("/mentor-sessions/{session_id}")
def get_mentor_session(session_id: int):
    try:
        record = get_record(
            "mentor_sessions",
            session_id,
            "Mentor session not found."
        )
        return {"status": "success", "mentor_session": record}

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve mentor session", error)


@app.put("/mentor-sessions/{session_id}")
def update_mentor_session(
    session_id: int,
    update: MentorSessionUpdate
):
    allowed = ["Scheduled", "Completed", "Cancelled"]

    try:
        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No session information provided."
            )

        if "status" in data and data["status"] not in allowed:
            raise HTTPException(
                status_code=400,
                detail="Invalid session status."
            )

        data["updated_at"] = current_timestamp()

        record = update_record(
            "mentor_sessions",
            session_id,
            data,
            "Mentor session not found."
        )

        return {
            "status": "success",
            "message": "Mentor session updated successfully.",
            "mentor_session": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor session", error)


@app.delete("/mentor-sessions/{session_id}")
def delete_mentor_session(session_id: int):
    try:
        existing = delete_record(
            "mentor_sessions",
            session_id,
            "Mentor session not found."
        )

        return {
            "status": "success",
            "message": "Mentor session deleted successfully.",
            "deleted_session": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor session", error)


# ==========================================================
# 15. MENTOR FEEDBACK
# ==========================================================


@app.post("/mentor-feedback", status_code=201)
def create_mentor_feedback(feedback: MentorFeedbackCreate):
    try:
        # Validate feedback type
        allowed_types = [
            "StartupToMentor",
            "MentorToStartup"
        ]

        if feedback.feedback_type not in allowed_types:
            raise HTTPException(
                status_code=400,
                detail="Invalid feedback type."
            )

        # Verify mentoring session
        session = get_record(
            "mentor_sessions",
            feedback.session_id,
            "Mentor session not found."
        )

        # Feedback only after completed sessions
        if session["status"] != "Completed":
            raise HTTPException(
                status_code=400,
                detail="Feedback can only be submitted for completed sessions."
            )

        # Verify startup
        if int(session["startup_id"]) != feedback.startup_id:
            raise HTTPException(
                status_code=400,
                detail="Feedback startup does not match the session."
            )

        # Verify mentor
        if int(session["mentor_id"]) != feedback.mentor_id:
            raise HTTPException(
                status_code=400,
                detail="Feedback mentor does not match the session."
            )

        # Save feedback
        record = create_record(
            "mentor_feedback",
            feedback.model_dump(exclude_none=True),
            "Mentor feedback submission failed."
        )

        return {
            "status": "success",
            "message": "Feedback submitted successfully.",
            "feedback": record
        }

    except HTTPException:
        raise

    except Exception as error:
        handle_error(
            "Could not submit mentor feedback",
            error
        )


@app.get("/mentor-feedback")
def get_mentor_feedback():
    try:
        result = (
            supabase.table("mentor_feedback")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "feedback": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve mentor feedback", error)


@app.put("/mentor-feedback/{feedback_id}")
def update_mentor_feedback(
    feedback_id: int,
    update: MentorFeedbackUpdate
):
    try:
        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No valid feedback fields provided."
            )

        record = update_record(
            "mentor_feedback",
            feedback_id,
            data,
            "Feedback not found."
        )

        return {
            "status": "success",
            "message": "Feedback updated successfully.",
            "feedback": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update mentor feedback", error)


@app.delete("/mentor-feedback/{feedback_id}")
def delete_mentor_feedback(feedback_id: int):
    try:
        existing = delete_record(
            "mentor_feedback",
            feedback_id,
            "Feedback not found."
        )

        return {
            "status": "success",
            "message": "Feedback deleted successfully.",
            "deleted_feedback": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete mentor feedback", error)


# ==========================================================
# 16. INVESTMENT APPLICATIONS
# ==========================================================

INVESTMENT_APPLICATION_STATUSES = [
    "Submitted",
    "Under Review",
    "Interested",
    "Rejected",
    "Meeting Scheduled",
    "Due Diligence",
    "Committed",
    "Closed"
]


@app.post("/investment-applications", status_code=201)
def create_investment_application(
    application: InvestmentApplicationCreate
):
    try:
        get_record(
            "startups",
            application.startup_id,
            "Startup not found."
        )

        investor = get_record(
            "investors",
            application.investor_id,
            "Investor not found."
        )

        if investor.get("verification_status") != "Verified":
            raise HTTPException(
                status_code=400,
                detail="Only verified investors can receive applications."
            )

        data = application.model_dump(exclude_none=True)
        data["status"] = "Submitted"

        record = create_record(
            "investment_applications",
            data,
            "Investment application creation failed."
        )

        return {
            "status": "success",
            "message": "Investment application submitted successfully.",
            "application": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create investment application", error)


@app.get("/investment-applications")
def get_investment_applications():
    try:
        result = (
            supabase.table("investment_applications")
            .select("*")
            .order("application_date", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "applications": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve investment applications", error)


@app.get("/investment-applications/{application_id}")
def get_investment_application(application_id: int):
    try:
        record = get_record(
            "investment_applications",
            application_id,
            "Investment application not found."
        )

        return {
            "status": "success",
            "application": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve investment application", error)


@app.put("/investment-applications/{application_id}")
def update_investment_application(
    application_id: int,
    update: InvestmentApplicationUpdate
):
    try:
        get_record(
            "investment_applications",
            application_id,
            "Investment application not found."
        )

        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No application information provided."
            )

        if (
            "status" in data
            and data["status"] not in INVESTMENT_APPLICATION_STATUSES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid investment application status."
            )

        data["updated_at"] = current_timestamp()

        if "status" in data:
            data["reviewed_at"] = current_timestamp()

        record = update_record(
            "investment_applications",
            application_id,
            data,
            "Investment application not found."
        )

        return {
            "status": "success",
            "message": "Investment application updated successfully.",
            "application": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investment application", error)


@app.delete("/investment-applications/{application_id}")
def delete_investment_application(application_id: int):
    try:
        existing = delete_record(
            "investment_applications",
            application_id,
            "Investment application not found."
        )

        return {
            "status": "success",
            "message": "Investment application deleted successfully.",
            "deleted_application": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete investment application", error)


# ==========================================================
# 17. INVESTMENT PROPOSALS
# ==========================================================

PROPOSAL_STATUSES = [
    "Draft",
    "Sent",
    "Under Review",
    "Accepted",
    "Rejected",
    "Withdrawn"
]


@app.post("/investment-proposals", status_code=201)
def create_investment_proposal(
    proposal: InvestmentProposalCreate
):
    try:
        get_record(
            "investment_applications",
            proposal.application_id,
            "Investment application not found."
        )

        if proposal.status not in PROPOSAL_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid proposal status."
            )

        record = create_record(
            "investment_proposals",
            proposal.model_dump(exclude_none=True),
            "Investment proposal creation failed."
        )

        return {
            "status": "success",
            "message": "Investment proposal created successfully.",
            "proposal": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create investment proposal", error)


@app.get("/investment-proposals")
def get_investment_proposals():
    try:
        result = (
            supabase.table("investment_proposals")
            .select("*")
            .order("proposed_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "proposals": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve investment proposals", error)


@app.get("/investment-proposals/{proposal_id}")
def get_investment_proposal(proposal_id: int):
    try:
        record = get_record(
            "investment_proposals",
            proposal_id,
            "Investment proposal not found."
        )

        return {"status": "success", "proposal": record}

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve investment proposal", error)


@app.put("/investment-proposals/{proposal_id}")
def update_investment_proposal(
    proposal_id: int,
    update: InvestmentProposalUpdate
):
    try:
        get_record(
            "investment_proposals",
            proposal_id,
            "Investment proposal not found."
        )

        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No proposal information provided."
            )

        if (
            "status" in data
            and data["status"] not in PROPOSAL_STATUSES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid proposal status."
            )

        data["updated_at"] = current_timestamp()

        if data.get("status") in ["Accepted", "Rejected"]:
            data["responded_at"] = current_timestamp()

        record = update_record(
            "investment_proposals",
            proposal_id,
            data,
            "Investment proposal not found."
        )

        return {
            "status": "success",
            "message": "Investment proposal updated successfully.",
            "proposal": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investment proposal", error)


@app.delete("/investment-proposals/{proposal_id}")
def delete_investment_proposal(proposal_id: int):
    try:
        existing = delete_record(
            "investment_proposals",
            proposal_id,
            "Investment proposal not found."
        )

        return {
            "status": "success",
            "message": "Investment proposal deleted successfully.",
            "deleted_proposal": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete investment proposal", error)


# ==========================================================
# 18. INVESTOR MEETINGS
# ==========================================================

MEETING_STATUSES = [
    "Scheduled",
    "Completed",
    "Cancelled",
    "Rescheduled"
]


@app.post("/investor-meetings", status_code=201)
def create_investor_meeting(meeting: InvestorMeetingCreate):
    try:
        get_record(
            "investment_applications",
            meeting.application_id,
            "Investment application not found."
        )

        if meeting.status not in MEETING_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid meeting status."
            )

        record = create_record(
            "investor_meetings",
            meeting.model_dump(exclude_none=True),
            "Investor meeting creation failed."
        )

        return {
            "status": "success",
            "message": "Investor meeting scheduled successfully.",
            "meeting": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create investor meeting", error)


@app.get("/investor-meetings")
def get_investor_meetings():
    try:
        result = (
            supabase.table("investor_meetings")
            .select("*")
            .order("meeting_date", desc=False)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "meetings": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve investor meetings", error)


@app.get("/investor-meetings/{meeting_id}")
def get_investor_meeting(meeting_id: int):
    try:
        record = get_record(
            "investor_meetings",
            meeting_id,
            "Investor meeting not found."
        )

        return {"status": "success", "meeting": record}

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve investor meeting", error)


@app.put("/investor-meetings/{meeting_id}")
def update_investor_meeting(
    meeting_id: int,
    update: InvestorMeetingUpdate
):
    try:
        get_record(
            "investor_meetings",
            meeting_id,
            "Investor meeting not found."
        )

        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No meeting information provided."
            )

        if (
            "status" in data
            and data["status"] not in MEETING_STATUSES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid meeting status."
            )

        data["updated_at"] = current_timestamp()

        record = update_record(
            "investor_meetings",
            meeting_id,
            data,
            "Investor meeting not found."
        )

        return {
            "status": "success",
            "message": "Investor meeting updated successfully.",
            "meeting": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investor meeting", error)


@app.delete("/investor-meetings/{meeting_id}")
def delete_investor_meeting(meeting_id: int):
    try:
        existing = delete_record(
            "investor_meetings",
            meeting_id,
            "Investor meeting not found."
        )

        return {
            "status": "success",
            "message": "Investor meeting deleted successfully.",
            "deleted_meeting": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete investor meeting", error)


# ==========================================================
# 19. INVESTMENT UPDATES / TRACKER
# ==========================================================

@app.post("/investment-updates", status_code=201)
def create_investment_update(update: InvestmentUpdateCreate):
    try:
        application = get_record(
            "investment_applications",
            update.application_id,
            "Investment application not found."
        )

        if update.new_status not in INVESTMENT_APPLICATION_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid investment application status."
            )

        update_data = update.model_dump(exclude_none=True)
        update_data["previous_status"] = application["status"]

        history_record = create_record(
            "investment_updates",
            update_data,
            "Investment update creation failed."
        )

        application_record = update_record(
            "investment_applications",
            update.application_id,
            {
                "status": update.new_status,
                "reviewed_at": current_timestamp(),
                "updated_at": current_timestamp()
            },
            "Investment application not found."
        )

        return {
            "status": "success",
            "message": "Investment status updated successfully.",
            "update": history_record,
            "application": application_record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create investment update", error)


@app.get("/investment-updates")
def get_investment_updates():
    try:
        result = (
            supabase.table("investment_updates")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "updates": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve investment updates", error)


@app.get("/investment-updates/{application_id}")
def get_application_updates(application_id: int):
    try:
        get_record(
            "investment_applications",
            application_id,
            "Investment application not found."
        )

        result = (
            supabase.table("investment_updates")
            .select("*")
            .eq("application_id", application_id)
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "updates": result.data
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve application updates", error)


# ==========================================================
# 20. INVESTMENT COMMUNICATIONS
# ==========================================================

SENDER_TYPES = ["Startup", "Investor", "Incubator"]

COMMUNICATION_TYPES = [
    "Message",
    "Email",
    "Call",
    "Meeting",
    "Other"
]


@app.post("/investment-communications", status_code=201)
def create_investment_communication(
    communication: InvestmentCommunicationCreate
):
    try:
        get_record(
            "investment_applications",
            communication.application_id,
            "Investment application not found."
        )

        if communication.sender_type not in SENDER_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Invalid sender type."
            )

        if communication.communication_type not in COMMUNICATION_TYPES:
            raise HTTPException(
                status_code=400,
                detail="Invalid communication type."
            )

        record = create_record(
            "investment_communications",
            communication.model_dump(exclude_none=True),
            "Investment communication creation failed."
        )

        return {
            "status": "success",
            "message": "Communication recorded successfully.",
            "communication": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create investment communication", error)


@app.get("/investment-communications")
def get_investment_communications():
    try:
        result = (
            supabase.table("investment_communications")
            .select("*")
            .order("communication_date", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "communications": result.data
        }

    except Exception as error:
        handle_error("Could not retrieve investment communications", error)


@app.get("/investment-communications/{application_id}")
def get_application_communications(application_id: int):
    try:
        get_record(
            "investment_applications",
            application_id,
            "Investment application not found."
        )

        result = (
            supabase.table("investment_communications")
            .select("*")
            .eq("application_id", application_id)
            .order("communication_date", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data),
            "communications": result.data
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve application communications", error)


@app.put("/investment-communications/{communication_id}")
def update_investment_communication(
    communication_id: int,
    update: InvestmentCommunicationUpdate
):
    try:
        get_record(
            "investment_communications",
            communication_id,
            "Investment communication not found."
        )

        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No communication information provided."
            )

        if (
            "sender_type" in data
            and data["sender_type"] not in SENDER_TYPES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid sender type."
            )

        if (
            "communication_type" in data
            and data["communication_type"] not in COMMUNICATION_TYPES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid communication type."
            )

        record = update_record(
            "investment_communications",
            communication_id,
            data,
            "Investment communication not found."
        )

        return {
            "status": "success",
            "message": "Communication updated successfully.",
            "communication": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update investment communication", error)


@app.delete("/investment-communications/{communication_id}")
def delete_investment_communication(communication_id: int):
    try:
        existing = delete_record(
            "investment_communications",
            communication_id,
            "Investment communication not found."
        )

        return {
            "status": "success",
            "message": "Communication deleted successfully.",
            "deleted_communication": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete investment communication", error)
# ==========================================================
# INCUBATOR MANAGEMENT APIs
# ==========================================================

# CREATE INCUBATOR
@app.post("/incubators", status_code=201)
def create_incubator(incubator: IncubatorCreate):
    try:
        data = incubator.model_dump(exclude_none=True)

        if not data.get("name") or not data["name"].strip():
            raise HTTPException(
                status_code=400,
                detail="Incubator name is required."
            )

        data["name"] = data["name"].strip()

        record = create_record(
            "incubators",
            data,
            "Incubator creation failed."
        )

        return {
            "status": "success",
            "message": "Incubator created successfully.",
            "incubator": record
        }

    except HTTPException:
        raise

    except Exception as error:
        handle_error("Could not create incubator", error)


# GET ALL INCUBATORS
@app.get("/incubators")
def get_incubators():
    try:
        result = (
            supabase.table("incubators")
            .select("*")
            .order("name", desc=False)
            .execute()
        )

        records = result.data or []

        return {
            "status": "success",
            "total": len(records),
            "incubators": records
        }

    except Exception as error:
        handle_error("Could not retrieve incubators", error)
# ==========================================================
# 21. PROGRAMS & ACTIVITIES
# ==========================================================

PROGRAM_STATUSES = [
    "Upcoming",
    "Ongoing",
    "Completed",
    "Cancelled"
]


# CREATE PROGRAM
@app.post("/programs", status_code=201)
def create_program(program: ProgramCreate):
    try:
        data = program.model_dump(exclude_none=True)

        # Validate incubator ID
        if data.get("incubator_id") is not None:
            get_record(
                "incubators",
                data["incubator_id"],
                "Incubator not found."
            )

        # Validate program status
        if data["status"] not in PROGRAM_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid program status."
            )

        # Validate program dates
        if data.get("end_date") and data["end_date"] < data["start_date"]:
            raise HTTPException(
                status_code=400,
                detail="End date cannot be before start date."
            )

        data["start_date"] = data["start_date"].isoformat()

        if data.get("end_date"):
            data["end_date"] = data["end_date"].isoformat()

        # Save program
        record = create_record(
            "programs",
            data,
            "Program creation failed."
        )

        return {
            "status": "success",
            "message": "Program created successfully.",
            "program": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create program", error)

# GET PROGRAMS
@app.get("/programs")
def get_programs(incubator_id: Optional[int] = None):
    try:
        query = (
            supabase.table("programs")
            .select("*")
        )

        # Filter programs by incubator
        if incubator_id is not None:
            get_record(
                "incubators",
                incubator_id,
                "Incubator not found."
            )

            query = query.eq("incubator_id", incubator_id)

        result = (
            query
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "total": len(result.data or []),
            "programs": result.data or []
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error(
            "Could not retrieve programs",
            error
        )

# GET PROGRAM BY ID
@app.get("/programs/{program_id}")
def get_program(program_id: int):
    try:
        program = get_record(
            "programs",
            program_id,
            "Program not found."
        )

        return {
            "status": "success",
            "program": program
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve program", error)


# UPDATE PROGRAM
@app.put("/programs/{program_id}")
def update_program(
    program_id: int,
    update: ProgramUpdate
):
    try:
        existing = get_record(
            "programs",
            program_id,
            "Program not found."
        )

        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No program information provided."
            )

        # Validate incubator ID
        if (
            "incubator_id" in data
            and data["incubator_id"] is not None
        ):
            get_record(
                "incubators",
                data["incubator_id"],
                "Incubator not found."
            )

        # Validate program status
        if (
            "status" in data
            and data["status"] not in PROGRAM_STATUSES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid program status."
            )

        # Validate program dates
        start_date = data.get(
            "start_date",
            date.fromisoformat(existing["start_date"])
        )

        existing_end = existing.get("end_date")

        end_date = data.get(
            "end_date",
            date.fromisoformat(existing_end) if existing_end else None
        )

        if end_date and end_date < start_date:
            raise HTTPException(
                status_code=400,
                detail="End date cannot be before start date."
            )

        # Convert dates to ISO format
        if "start_date" in data and data["start_date"]:
            data["start_date"] = data["start_date"].isoformat()

        if "end_date" in data and data["end_date"]:
            data["end_date"] = data["end_date"].isoformat()

        data["updated_at"] = current_timestamp()

        record = update_record(
            "programs",
            program_id,
            data,
            "Program not found."
        )

        return {
            "status": "success",
            "message": "Program updated successfully.",
            "program": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update program", error)

# DELETE PROGRAM
@app.delete("/programs/{program_id}")
def delete_program(program_id: int):
    try:
        existing = delete_record(
            "programs",
            program_id,
            "Program not found."
        )

        return {
            "status": "success",
            "message": "Program deleted successfully.",
            "deleted_program": existing
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete program", error)

# ============================================================
# STARTUP PROGRESS & TRACKER APIs
# ============================================================

PROGRESS_STATUSES = [
    "Not Started",
    "In Progress",
    "Completed",
    "Delayed"
]

MILESTONE_STATUSES = [
    "Pending",
    "In Progress",
    "Completed",
    "Delayed"
]


# CREATE STARTUP PROGRESS
@app.post("/startup-progress")
def create_startup_progress(progress: StartupProgressCreate):
    try:
        data = progress.model_dump()

        if data.get("deadline"):
            data["deadline"] = data["deadline"].isoformat()

        if data.get("status") not in PROGRESS_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid progress status."
            )

        record = create_record(
    "startup_progress",
    data,
    "Could not create startup progress."
)

        return {
            "status": "success",
            "message": "Startup progress created successfully.",
            "progress": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create startup progress", error)


# GET ALL STARTUP PROGRESS
@app.get("/startup-progress")
def get_startup_progress():
    try:
        response = (
            supabase.table("startup_progress")
            .select("*")
            .order("id", desc=True)
            .execute()
        )

        records = response.data or []

        return {
            "status": "success",
            "total": len(records),
            "startup_progress": records
        }

    except Exception as error:
        handle_error("Could not retrieve startup progress", error)


# GET STARTUP PROGRESS BY ID
@app.get("/startup-progress/{progress_id}")
def get_startup_progress_by_id(progress_id: int):
    try:
        record = get_record(
            "startup_progress",
            progress_id,
            "Startup progress not found."
        )

        return {
            "status": "success",
            "progress": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve startup progress", error)


# UPDATE STARTUP PROGRESS
@app.put("/startup-progress/{progress_id}")
def update_startup_progress(
    progress_id: int,
    update: StartupProgressUpdate
):
    try:
        existing = get_record(
            "startup_progress",
            progress_id,
            "Startup progress not found."
        )

        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No progress information provided."
            )

        if (
            "status" in data
            and data["status"] not in PROGRESS_STATUSES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid progress status."
            )

        if (
            "progress_percentage" in data
            and data["progress_percentage"] is not None
            and not 0 <= data["progress_percentage"] <= 100
        ):
            raise HTTPException(
                status_code=400,
                detail="Progress percentage must be between 0 and 100."
            )

        if data.get("deadline"):
            data["deadline"] = data["deadline"].isoformat()

        data["updated_at"] = current_timestamp()

        record = update_record(
            "startup_progress",
            progress_id,
            data,
            "Startup progress not found."
        )

        return {
            "status": "success",
            "message": "Startup progress updated successfully.",
            "progress": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update startup progress", error)


# DELETE STARTUP PROGRESS
@app.delete("/startup-progress/{progress_id}")
def delete_startup_progress(progress_id: int):
    try:
        record = delete_record(
            "startup_progress",
            progress_id,
            "Startup progress not found."
        )

        return {
            "status": "success",
            "message": "Startup progress deleted successfully.",
            "deleted_progress": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete startup progress", error)


# ============================================================
# STARTUP MILESTONE APIs
# ============================================================

# CREATE MILESTONE
@app.post("/startup-milestones")
def create_startup_milestone(milestone: StartupMilestoneCreate):
    try:
        # Confirm the parent progress record exists.
        get_record(
            "startup_progress",
            milestone.progress_id,
            "Startup progress not found."
        )

        data = milestone.model_dump()

        if data.get("target_date"):
            data["target_date"] = data["target_date"].isoformat()

        if data.get("completion_date"):
            data["completion_date"] = data["completion_date"].isoformat()

        if data.get("status") not in MILESTONE_STATUSES:
            raise HTTPException(
                status_code=400,
                detail="Invalid milestone status."
            )

        record = create_record("startup_milestones", data)

        return {
            "status": "success",
            "message": "Milestone created successfully.",
            "milestone": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not create milestone", error)


# GET ALL MILESTONES
@app.get("/startup-milestones")
def get_startup_milestones(progress_id: Optional[int] = None):
    try:
        query = supabase.table("startup_milestones").select("*")

        if progress_id is not None:
            query = query.eq("progress_id", progress_id)

        response = query.order("id", desc=True).execute()
        records = response.data or []

        return {
            "status": "success",
            "total": len(records),
            "milestones": records
        }

    except Exception as error:
        handle_error("Could not retrieve milestones", error)


# GET MILESTONE BY ID
@app.get("/startup-milestones/{milestone_id}")
def get_startup_milestone_by_id(milestone_id: int):
    try:
        record = get_record(
            "startup_milestones",
            milestone_id,
            "Milestone not found."
        )

        return {
            "status": "success",
            "milestone": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not retrieve milestone", error)


# UPDATE MILESTONE
@app.put("/startup-milestones/{milestone_id}")
def update_startup_milestone(
    milestone_id: int,
    update: StartupMilestoneUpdate
):
    try:
        get_record(
            "startup_milestones",
            milestone_id,
            "Milestone not found."
        )

        data = update.model_dump(exclude_unset=True)

        if not data:
            raise HTTPException(
                status_code=400,
                detail="No milestone information provided."
            )

        if (
            "status" in data
            and data["status"] not in MILESTONE_STATUSES
        ):
            raise HTTPException(
                status_code=400,
                detail="Invalid milestone status."
            )

        if data.get("target_date"):
            data["target_date"] = data["target_date"].isoformat()

        if data.get("completion_date"):
            data["completion_date"] = data["completion_date"].isoformat()

        data["updated_at"] = current_timestamp()

        record = update_record(
            "startup_milestones",
            milestone_id,
            data,
            "Milestone not found."
        )

        return {
            "status": "success",
            "message": "Milestone updated successfully.",
            "milestone": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update milestone", error)


# DELETE MILESTONE
@app.delete("/startup-milestones/{milestone_id}")
def delete_startup_milestone(milestone_id: int):
    try:
        record = delete_record(
            "startup_milestones",
            milestone_id,
            "Milestone not found."
        )

        return {
            "status": "success",
            "message": "Milestone deleted successfully.",
            "deleted_milestone": record
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not delete milestone", error)
# ============================================================
# STATISTICS & REPORTS API
# ============================================================

@app.get("/statistics/overview")
def get_statistics_overview():
    try:
        startups = (
            supabase.table("startups")
            .select("id", count="exact")
            .execute()
        )

        mentors = (
            supabase.table("mentors")
            .select("id", count="exact")
            .execute()
        )

        investors = (
            supabase.table("investors")
            .select("id", count="exact")
            .execute()
        )

        programs = (
            supabase.table("programs")
            .select("id", count="exact")
            .execute()
        )

        return {
            "status": "success",
            "statistics": {
                "startups": startups.count or 0,
                "mentors": mentors.count or 0,
                "investors": investors.count or 0,
                "programs": programs.count or 0
            }
        }

    except Exception as error:
        handle_error(
            "Could not retrieve platform statistics",
            error
        )
        
# ============================================================
# DETAILED PLATFORM ANALYTICS API
# ============================================================

@app.get("/statistics/analytics")
def get_platform_analytics():
    try:
        # FETCH DATABASE RECORDS
        startups = (
            supabase.table("startups")
            .select("*")
            .execute()
        ).data or []

        mentors = (
            supabase.table("mentors")
            .select("*")
            .execute()
        ).data or []

        investors = (
            supabase.table("investors")
            .select("*")
            .execute()
        ).data or []

        programs = (
            supabase.table("programs")
            .select("*")
            .execute()
        ).data or []

        mentor_sessions = (
            supabase.table("mentor_sessions")
            .select("*")
            .execute()
        ).data or []

        investment_applications = (
            supabase.table("investment_applications")
            .select("*")
            .execute()
        ).data or []

        progress_records = (
            supabase.table("startup_progress")
            .select("*")
            .execute()
        ).data or []

        # STARTUP STATUS DISTRIBUTION
        startup_status = {}

        for startup in startups:
            status = startup.get("status") or "Unknown"
            startup_status[status] = (
                startup_status.get(status, 0) + 1
            )

        # STARTUP SECTOR DISTRIBUTION
        startup_sector = {}

        for startup in startups:
            sector = startup.get("sector") or "Not Specified"
            startup_sector[sector] = (
                startup_sector.get(sector, 0) + 1
            )

        # MENTOR ENGAGEMENT
        mentor_engagement = {
            "total_mentors": len(mentors),
            "verified_mentors": sum(
                1 for m in mentors
                if m.get("verification_status") == "Verified"
            ),
            "available_mentors": sum(
                1 for m in mentors
                if m.get("availability_status") == "Available"
            ),
            "total_sessions": len(mentor_sessions),
            "completed_sessions": sum(
                1 for s in mentor_sessions
                if s.get("status") == "Completed"
            )
        }

        # INVESTOR ACTIVITY
        investor_activity = {
            "total_investors": len(investors),
            "verified_investors": sum(
                1 for i in investors
                if i.get("verification_status") == "Verified"
            ),
            "total_applications": len(investment_applications),
            "committed_applications": sum(
                1 for a in investment_applications
                if a.get("status") == "Committed"
            )
        }

        # PROGRAM STATUS DISTRIBUTION
        program_status = {}

        for program in programs:
            status = program.get("status") or "Unknown"
            program_status[status] = (
                program_status.get(status, 0) + 1
            )

        # STARTUP PROGRESS
        progress_summary = {
            "total_records": len(progress_records),
            "average_progress": round(
                sum(
                    p.get("progress_percentage", 0) or 0
                    for p in progress_records
                ) / len(progress_records),
                2
            ) if progress_records else 0,
            "completed": sum(
                1 for p in progress_records
                if p.get("status") == "Completed"
            ),
            "in_progress": sum(
                1 for p in progress_records
                if p.get("status") == "In Progress"
            ),
            "delayed": sum(
                1 for p in progress_records
                if p.get("status") == "Delayed"
            )
        }

        return {
            "status": "success",
            "analytics": {
                "startup_status": startup_status,
                "startup_sector": startup_sector,
                "mentor_engagement": mentor_engagement,
                "investor_activity": investor_activity,
                "program_status": program_status,
                "startup_progress": progress_summary
            }
        }

    except Exception as error:
        handle_error(
            "Could not retrieve platform analytics",
            error
        )
# ============================================================
# MENTOR ACTIVITY TRACKER SUMMARY API
# ============================================================

@app.get("/mentor-activity/summary")
def get_mentor_activity_summary():
    try:
        mentors = (
            supabase.table("mentors")
            .select("id")
            .execute()
        ).data or []

        sessions = (
            supabase.table("mentor_sessions")
            .select("*")
            .execute()
        ).data or []

        completed_sessions = [
            session for session in sessions
            if session.get("status") == "Completed"
        ]

        total_minutes = sum(
            session.get("duration_minutes", 0) or 0
            for session in completed_sessions
        )

        total_hours = round(total_minutes / 60, 2)

        return {
            "status": "success",
            "summary": {
                "total_mentors": len(mentors),
                "total_sessions": len(sessions),
                "completed_sessions": len(completed_sessions),
                "total_mentoring_hours": total_hours
            }
        }

    except Exception as error:
        handle_error(
            "Could not retrieve mentor activity summary",
            error
        )
# ==========================================
# NOTIFICATION MODELS
# ==========================================

class NotificationCreate(BaseModel):
    title: str
    message: str
    category: str = "System"
    is_read: bool = False


class NotificationUpdate(BaseModel):
    title: Optional[str] = None
    message: Optional[str] = None
    category: Optional[str] = None
    is_read: Optional[bool] = None


class NotificationReadUpdate(BaseModel):
    is_read: bool

# ============================================================
# NOTIFICATIONS MANAGEMENT APIs
# ============================================================

# GET ALL NOTIFICATIONS
@app.get("/notifications")
def get_notifications():
    try:
        response = (
            supabase.table("notifications")
            .select("*")
            .order("created_at", desc=True)
            .execute()
        )

        return {
            "status": "success",
            "notifications": response.data or [],
            "total": len(response.data or [])
        }

    except Exception as error:
        handle_error(
            "Could not retrieve notifications",
            error
        )


# CREATE NOTIFICATION
@app.post("/notifications")
def create_notification(notification: NotificationCreate):
    try:
        data = notification.model_dump()

        response = (
            supabase.table("notifications")
            .insert(data)
            .execute()
        )

        return {
            "status": "success",
            "message": "Notification created successfully",
            "notification": response.data[0] if response.data else None
        }

    except Exception as error:
        handle_error(
            "Could not create notification",
            error
        )


# MARK ALL NOTIFICATIONS AS READ
# Keep this route before /notifications/{notification_id}
@app.put("/notifications/mark-all-read")
def mark_all_notifications_read():
    try:
        response = (
            supabase.table("notifications")
            .update({
                "is_read": True,
                "updated_at": current_timestamp()
            })
            .eq("is_read", False)
            .execute()
        )

        return {
            "status": "success",
            "message": "All notifications marked as read",
            "updated_count": len(response.data or [])
        }

    except Exception as error:
        handle_error(
            "Could not mark all notifications as read",
            error
        )


# GET NOTIFICATION BY ID
@app.get("/notifications/{notification_id}")
def get_notification(notification_id: int):
    try:
        response = (
            supabase.table("notifications")
            .select("*")
            .eq("id", notification_id)
            .execute()
        )

        if not response.data:
            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "notification": response.data[0]
        }

    except Exception as error:
        handle_error(
            "Could not retrieve notification",
            error
        )


# UPDATE NOTIFICATION
@app.put("/notifications/{notification_id}")
def update_notification(
    notification_id: int,
    notification: NotificationUpdate
):
    try:
        data = notification.model_dump(exclude_unset=True)

        if not data:
            return {
                "status": "error",
                "message": "No update data provided"
            }

        data["updated_at"] = current_timestamp()

        response = (
            supabase.table("notifications")
            .update(data)
            .eq("id", notification_id)
            .execute()
        )

        if not response.data:
            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "message": "Notification updated successfully",
            "notification": response.data[0]
        }

    except Exception as error:
        handle_error(
            "Could not update notification",
            error
        )


# MARK SINGLE NOTIFICATION AS READ
@app.put("/notifications/{notification_id}/read")
def mark_notification_as_read(notification_id: int):
    try:
        response = (
            supabase.table("notifications")
            .update({
                "is_read": True,
                "updated_at": current_timestamp()
            })
            .eq("id", notification_id)
            .execute()
        )

        if not response.data:
            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "message": "Notification marked as read",
            "notification": response.data[0]
        }

    except Exception as error:
        handle_error(
            "Could not mark notification as read",
            error
        )


# DELETE NOTIFICATION
@app.delete("/notifications/{notification_id}")
def delete_notification(notification_id: int):
    try:
        response = (
            supabase.table("notifications")
            .delete()
            .eq("id", notification_id)
            .execute()
        )

        if not response.data:
            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "message": "Notification deleted successfully"
        }

    except Exception as error:
        handle_error(
            "Could not delete notification",
            error
        )


# DELETE ALL NOTIFICATIONS
@app.delete("/notifications")
def delete_all_notifications():
    try:
        response = (
            supabase.table("notifications")
            .delete()
            .gte("id", 0)
            .execute()
        )

        return {
            "status": "success",
            "message": "All notifications deleted successfully",
            "deleted_count": len(response.data or [])
        }

    except Exception as error:
        handle_error(
            "Could not delete all notifications",
            error
        )

# ==========================================================
# INCUBATOR SETTINGS
# ==========================================================

from typing import Optional, Literal
from pydantic import BaseModel, EmailStr, Field


# SETTINGS UPDATE MODEL
class SettingsUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone: Optional[str] = None
    organization: Optional[str] = None
    designation: Optional[str] = None

    email_notifications: Optional[bool] = None
    startup_notifications: Optional[bool] = None
    mentor_notifications: Optional[bool] = None
    investor_notifications: Optional[bool] = None
    program_notifications: Optional[bool] = None
    system_notifications: Optional[bool] = None

    theme: Optional[Literal["light", "dark", "system"]] = None
    language: Optional[
        Literal["English", "Hindi", "Kannada", "Marathi"]
    ] = None


# GET SETTINGS
@app.get("/settings")
def get_settings():
    try:
        response = (
            supabase.table("incubator_settings")
            .select("*")
            .eq("id", 1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Settings record not found. Check the Supabase table."
            )

        return {
            "status": "success",
            "settings": response.data[0]
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not fetch settings", error)


# UPDATE SETTINGS
@app.put("/settings")
def update_settings(settings: SettingsUpdate):
    try:
        update_data = settings.model_dump(exclude_unset=True)

        if not update_data:
            raise HTTPException(
                status_code=400,
                detail="No settings fields were provided"
            )

        update_data["updated_at"] = current_timestamp()

        response = (
            supabase.table("incubator_settings")
            .update(update_data)
            .eq("id", 1)
            .execute()
        )

        if not response.data:
            raise HTTPException(
                status_code=404,
                detail="Settings record not found"
            )

        return {
            "status": "success",
            "message": "Settings updated successfully",
            "settings": response.data[0]
        }

    except HTTPException:
        raise
    except Exception as error:
        handle_error("Could not update settings", error)
