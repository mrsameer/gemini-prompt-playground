from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from google import genai
from google.genai.types import HttpOptions
import os
import json
import tempfile

app = FastAPI()

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class GenerateRequest(BaseModel):
    project: str
    location: str
    model: str
    serviceAccountJson: str
    prompt: str
    systemInstruction: str | None = None


class LocationsRequest(BaseModel):
    project: str
    serviceAccountJson: str


class ModelsRequest(BaseModel):
    project: str
    location: str
    serviceAccountJson: str


@app.post("/api/generate")
async def generate_content(request: GenerateRequest):
    """Generate content using Vertex AI Gemini."""
    temp_creds_file = None
    try:
        # Parse service account credentials
        credentials = json.loads(request.serviceAccountJson)

        # Write credentials to a temporary file
        with tempfile.NamedTemporaryFile(mode='w', suffix='.json', delete=False) as f:
            json.dump(credentials, f)
            temp_creds_file = f.name

        # Set environment variables for authentication
        os.environ['GOOGLE_APPLICATION_CREDENTIALS'] = temp_creds_file
        os.environ['GOOGLE_CLOUD_PROJECT'] = request.project
        os.environ['GOOGLE_CLOUD_LOCATION'] = request.location
        os.environ['GOOGLE_GENAI_USE_VERTEXAI'] = 'True'

        # Create client with service account credentials
        client = genai.Client(
            vertexai=True,
            project=request.project,
            location=request.location,
            http_options=HttpOptions(api_version="v1")
        )

        # Build the request
        contents = request.prompt
        config = {}

        if request.systemInstruction:
            config['system_instruction'] = request.systemInstruction

        # Generate content
        response = client.models.generate_content(
            model=request.model,
            contents=contents,
            config=config
        )

        # Extract response data
        result = {
            'candidates': [
                {
                    'content': {
                        'parts': [{'text': response.text}]
                    }
                }
            ]
        }

        # Add usage metadata if available - capture ALL fields
        if hasattr(response, 'usage_metadata'):
            # Use model_dump() to safely extract all fields from Pydantic model
            try:
                # Try Pydantic v2 method first
                usage_data = response.usage_metadata.model_dump()
            except AttributeError:
                # Fallback to Pydantic v1 method
                try:
                    usage_data = response.usage_metadata.dict()
                except AttributeError:
                    # If it's not a Pydantic model, manually extract known fields
                    usage_data = {}
                    for attr_name in ['prompt_token_count', 'candidates_token_count',
                                     'total_token_count', 'cached_content_token_count']:
                        if hasattr(response.usage_metadata, attr_name):
                            usage_data[attr_name] = getattr(response.usage_metadata, attr_name)

            # Convert snake_case to camelCase for frontend consistency
            usage_dict = {}
            for key, value in usage_data.items():
                # Convert snake_case to camelCase
                if key == 'prompt_token_count':
                    usage_dict['promptTokenCount'] = value
                elif key == 'candidates_token_count':
                    usage_dict['candidatesTokenCount'] = value
                elif key == 'total_token_count':
                    usage_dict['totalTokenCount'] = value
                elif key == 'cached_content_token_count':
                    usage_dict['cachedContentTokenCount'] = value
                else:
                    # Convert any other snake_case to camelCase
                    camel_case = ''.join(
                        word.capitalize() if i > 0 else word
                        for i, word in enumerate(key.split('_'))
                    )
                    usage_dict[camel_case] = value

            result['usageMetadata'] = usage_dict

        return result

    except json.JSONDecodeError:
        raise HTTPException(status_code=400, detail="Invalid Service Account JSON format")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
    finally:
        # Clean up temporary credentials file
        if temp_creds_file and os.path.exists(temp_creds_file):
            try:
                os.unlink(temp_creds_file)
            except Exception:
                pass


@app.post("/api/vertex/locations")
async def list_locations(request: LocationsRequest):
    """List available Vertex AI locations."""
    try:
        # Common Vertex AI locations that support Generative AI
        locations = [
            {"locationId": "us-central1", "displayName": "Iowa (us-central1)"},
            {"locationId": "us-east1", "displayName": "South Carolina (us-east1)"},
            {"locationId": "us-east4", "displayName": "Northern Virginia (us-east4)"},
            {"locationId": "us-west1", "displayName": "Oregon (us-west1)"},
            {"locationId": "us-west4", "displayName": "Nevada (us-west4)"},
            {"locationId": "europe-west1", "displayName": "Belgium (europe-west1)"},
            {"locationId": "europe-west2", "displayName": "London (europe-west2)"},
            {"locationId": "europe-west3", "displayName": "Frankfurt (europe-west3)"},
            {"locationId": "europe-west4", "displayName": "Netherlands (europe-west4)"},
            {"locationId": "europe-west8", "displayName": "Milan (europe-west8)"},
            {"locationId": "europe-west9", "displayName": "Paris (europe-west9)"},
            {"locationId": "asia-south1", "displayName": "Mumbai (asia-south1)"},
            {"locationId": "asia-southeast1", "displayName": "Singapore (asia-southeast1)"},
            {"locationId": "asia-northeast1", "displayName": "Tokyo (asia-northeast1)"},
            {"locationId": "asia-northeast3", "displayName": "Seoul (asia-northeast3)"},
        ]

        return {"locations": locations}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/vertex/models")
async def list_models(request: ModelsRequest):
    """List available Gemini models."""
    try:
        # Return curated list of Gemini models
        # Note: Vertex AI does not provide a REST API to list publisher models dynamically
        # Reference: https://cloud.google.com/vertex-ai/generative-ai/docs/learn/locations
        models = [
            {"name": "gemini-2.5-flash", "displayName": "Gemini 2.5 Flash"},
            {"name": "gemini-2.5-flash-lite", "displayName": "Gemini 2.5 Flash-Lite"},
            {"name": "gemini-2.5-flash-image", "displayName": "Gemini 2.5 Flash Image"},
            {"name": "gemini-2.5-pro", "displayName": "Gemini 2.5 Pro"},
            {"name": "gemini-2.0-flash", "displayName": "Gemini 2.0 Flash"},
            {"name": "gemini-2.0-flash-exp", "displayName": "Gemini 2.0 Flash (Experimental)"},
            {"name": "gemini-1.5-pro", "displayName": "Gemini 1.5 Pro"},
            {"name": "gemini-1.5-pro-002", "displayName": "Gemini 1.5 Pro (002)"},
            {"name": "gemini-1.5-flash", "displayName": "Gemini 1.5 Flash"},
            {"name": "gemini-1.5-flash-002", "displayName": "Gemini 1.5 Flash (002)"},
            {"name": "gemini-1.0-pro", "displayName": "Gemini 1.0 Pro"},
            {"name": "gemini-1.0-pro-002", "displayName": "Gemini 1.0 Pro (002)"},
        ]

        return {"models": models}

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/health")
async def health_check():
    """Health check endpoint."""
    return {"status": "ok"}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=3001)
