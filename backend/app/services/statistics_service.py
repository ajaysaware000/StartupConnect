from app.core.database import get_supabase


def get_statistics_overview_service():
    supabase = get_supabase()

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
        "startups": startups.count or 0,
        "mentors": mentors.count or 0,
        "investors": investors.count or 0,
        "programs": programs.count or 0
    }


def get_platform_analytics_service():
    supabase = get_supabase()

    startups = (
        supabase.table("startups").select("*").execute()
    ).data or []

    mentors = (
        supabase.table("mentors").select("*").execute()
    ).data or []

    investors = (
        supabase.table("investors").select("*").execute()
    ).data or []

    programs = (
        supabase.table("programs").select("*").execute()
    ).data or []

    mentor_sessions = (
        supabase.table("mentor_sessions").select("*").execute()
    ).data or []

    investment_applications = (
        supabase.table("investment_applications").select("*").execute()
    ).data or []

    progress_records = (
        supabase.table("startup_progress").select("*").execute()
    ).data or []

    startup_status = {}
    for startup in startups:
        status = startup.get("status") or "Unknown"
        startup_status[status] = startup_status.get(status, 0) + 1

    startup_sector = {}
    for startup in startups:
        sector = startup.get("sector") or "Not Specified"
        startup_sector[sector] = startup_sector.get(sector, 0) + 1

    mentor_engagement = {
        "total_mentors": len(mentors),
        "verified_mentors": sum(
            1 for mentor in mentors
            if mentor.get("verification_status") == "Verified"
        ),
        "available_mentors": sum(
            1 for mentor in mentors
            if mentor.get("availability_status") == "Available"
        ),
        "total_sessions": len(mentor_sessions),
        "completed_sessions": sum(
            1 for session in mentor_sessions
            if session.get("status") == "Completed"
        )
    }

    investor_activity = {
        "total_investors": len(investors),
        "verified_investors": sum(
            1 for investor in investors
            if investor.get("verification_status") == "Verified"
        ),
        "total_applications": len(investment_applications),
        "committed_applications": sum(
            1 for application in investment_applications
            if application.get("status") == "Committed"
        )
    }

    program_status = {}
    for program in programs:
        status = program.get("status") or "Unknown"
        program_status[status] = program_status.get(status, 0) + 1

    progress_summary = {
        "total_records": len(progress_records),
        "average_progress": round(
            sum(
                record.get("progress_percentage", 0) or 0
                for record in progress_records
            ) / len(progress_records),
            2
        ) if progress_records else 0,
        "completed": sum(
            1 for record in progress_records
            if record.get("status") == "Completed"
        ),
        "in_progress": sum(
            1 for record in progress_records
            if record.get("status") == "In Progress"
        ),
        "delayed": sum(
            1 for record in progress_records
            if record.get("status") == "Delayed"
        )
    }

    return {
        "startup_status": startup_status,
        "startup_sector": startup_sector,
        "mentor_engagement": mentor_engagement,
        "investor_activity": investor_activity,
        "program_status": program_status,
        "startup_progress": progress_summary
    }


def get_mentor_activity_summary_service():
    supabase = get_supabase()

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

    return {
        "total_mentors": len(mentors),
        "total_sessions": len(sessions),
        "completed_sessions": len(completed_sessions),
        "total_mentoring_hours": round(total_minutes / 60, 2)
    }