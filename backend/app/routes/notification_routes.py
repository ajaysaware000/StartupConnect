
from fastapi import APIRouter

from app.models.notification import (
    NotificationCreate,
    NotificationUpdate,
)

from app.services.notification_service import (
    create_notification_service,
    get_all_notifications_service,
    get_notification_by_id_service,
    update_notification_service,
    mark_all_notifications_read_service,
    mark_notification_as_read_service,
    delete_notification_service,
    delete_all_notifications_service,
)

from app.services.database_service import handle_error


router = APIRouter(
    tags=["Notifications Management"]
)


# ==========================================================
# 1. GET ALL NOTIFICATIONS
# ==========================================================

@router.get("/notifications")
def get_notifications():
    try:
        records = get_all_notifications_service()

        return {
            "status": "success",
            "notifications": records,
            "total": len(records)
        }

    except Exception as error:
        handle_error("Could not retrieve notifications", error)


# ==========================================================
# 2. CREATE NOTIFICATION
# ==========================================================

@router.post("/notifications")
def create_notification(notification: NotificationCreate):
    try:
        record = create_notification_service(notification)

        return {
            "status": "success",
            "message": "Notification created successfully",
            "notification": record
        }

    except Exception as error:
        handle_error("Could not create notification", error)


# ==========================================================
# 3. MARK ALL NOTIFICATIONS AS READ
# IMPORTANT: Keep this route before /notifications/{id}
# ==========================================================

@router.put("/notifications/mark-all-read")
def mark_all_notifications_read():
    try:
        updated_count = mark_all_notifications_read_service()

        return {
            "status": "success",
            "message": "All notifications marked as read",
            "updated_count": updated_count
        }

    except Exception as error:
        handle_error(
            "Could not mark all notifications as read",
            error
        )


# ==========================================================
# 4. GET NOTIFICATION BY ID
# ==========================================================

@router.get("/notifications/{notification_id}")
def get_notification(notification_id: int):
    try:
        record = get_notification_by_id_service(notification_id)

        if not record:
            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "notification": record
        }

    except Exception as error:
        handle_error("Could not retrieve notification", error)


# ==========================================================
# 5. UPDATE NOTIFICATION
# ==========================================================

@router.put("/notifications/{notification_id}")
def update_notification(
    notification_id: int,
    notification: NotificationUpdate
):
    try:
        record = update_notification_service(
            notification_id,
            notification
        )

        if not record:
            if not notification.model_dump(exclude_unset=True):
                return {
                    "status": "error",
                    "message": "No update data provided"
                }

            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "message": "Notification updated successfully",
            "notification": record
        }

    except Exception as error:
        handle_error("Could not update notification", error)


# ==========================================================
# 6. MARK SINGLE NOTIFICATION AS READ
# ==========================================================

@router.put("/notifications/{notification_id}/read")
def mark_notification_as_read(notification_id: int):
    try:
        record = mark_notification_as_read_service(
            notification_id
        )

        if not record:
            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "message": "Notification marked as read",
            "notification": record
        }

    except Exception as error:
        handle_error(
            "Could not mark notification as read",
            error
        )


# ==========================================================
# 7. DELETE NOTIFICATION
# ==========================================================

@router.delete("/notifications/{notification_id}")
def delete_notification(notification_id: int):
    try:
        deleted = delete_notification_service(notification_id)

        if not deleted:
            return {
                "status": "error",
                "message": "Notification not found"
            }

        return {
            "status": "success",
            "message": "Notification deleted successfully"
        }

    except Exception as error:
        handle_error("Could not delete notification", error)


# ==========================================================
# 8. DELETE ALL NOTIFICATIONS
# ==========================================================

@router.delete("/notifications")
def delete_all_notifications():
    try:
        deleted_count = delete_all_notifications_service()

        return {
            "status": "success",
            "message": "All notifications deleted successfully",
            "deleted_count": deleted_count
        }

    except Exception as error:
        handle_error(
            "Could not delete all notifications",
            error
        )
