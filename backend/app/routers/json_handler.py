"""JSON handling router for upload, format, and download endpoints."""

import json

from fastapi import APIRouter, HTTPException, UploadFile
from fastapi.responses import Response
from pydantic import BaseModel

router = APIRouter()


class FormatRequest(BaseModel):
    """Request model for JSON formatting."""

    content: dict | list
    indent: int = 2
    sort_keys: bool = False
    ensure_ascii: bool = False


class FormatResponse(BaseModel):
    """Response model for JSON formatting."""

    formatted: str


@router.post("/upload")
async def upload_json(file: UploadFile) -> dict:
    """Upload and parse a JSON file.

    Args:
        file: The JSON file to upload.

    Returns:
        Dict containing the filename and parsed JSON data.

    Raises:
        HTTPException: If the file is missing a .json extension or contains
            invalid JSON.
    """
    if not file.filename or not file.filename.endswith(".json"):
        raise HTTPException(status_code=400, detail="File must have a .json extension")

    content = await file.read()
    try:
        data = json.loads(content.decode("utf-8"))
    except (json.JSONDecodeError, UnicodeDecodeError) as e:
        raise HTTPException(status_code=400, detail=f"Invalid JSON: {e}") from e

    return {"filename": file.filename, "data": data}


@router.post("/format", response_model=FormatResponse)
def format_json(request: FormatRequest) -> FormatResponse:
    """Format JSON content with the specified options.

    Args:
        request: The formatting request with content and options.

    Returns:
        FormatResponse containing the formatted JSON string.
    """
    formatted = json.dumps(
        request.content,
        indent=request.indent,
        sort_keys=request.sort_keys,
        ensure_ascii=request.ensure_ascii,
    )
    return FormatResponse(formatted=formatted)


@router.post("/download")
def download_json(request: FormatRequest) -> Response:
    """Generate a downloadable formatted JSON file.

    Args:
        request: The formatting request with content and options.

    Returns:
        HTTP response with the JSON file as an attachment.
    """
    formatted = json.dumps(
        request.content,
        indent=request.indent,
        sort_keys=request.sort_keys,
        ensure_ascii=request.ensure_ascii,
    )
    return Response(
        content=formatted,
        media_type="application/json",
        headers={"Content-Disposition": "attachment; filename=output.json"},
    )


@router.post("/validate")
def validate_json(request: FormatRequest) -> dict[str, bool | str]:
    """Validate JSON content.

    Args:
        request: The request containing JSON content to validate.

    Returns:
        Dict with a valid flag and an optional message.
    """
    return {"valid": True, "message": "Valid JSON"}
