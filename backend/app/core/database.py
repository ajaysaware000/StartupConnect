from supabase import create_client, Client

from app.core.config import SUPABASE_URL, SUPABASE_SECRET_KEY


# Initialize Supabase client
supabase: Client = create_client(
    SUPABASE_URL,
    SUPABASE_SECRET_KEY
)


def get_supabase():
    """
    Return the shared Supabase client.
    """
    return supabase