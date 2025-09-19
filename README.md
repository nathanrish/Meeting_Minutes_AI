
# Video Meeting Minutes Generator - Microservices Architecture

A cloud-native web application that automatically processes video files, transcribes audio content, and generates professional meeting minutes using open-source AI technologies.

## Architecture Overview

This application follows a microservices architecture with the following key components:

### 🎯 Core Services
- **Video Processing Service** (Node.js + FFmpeg) - Handles video upload, conversion, and chunking
- **Transcription Service** (Python + Whisper) - Converts speech to text with high accuracy
- **LLM Service** (Python + Ollama) - Generates meeting minutes using local language models
- **Export Service** (Python + FastAPI) - Creates PDF, DOCX, and CSV outputs
- **API Gateway** (Kong) - Routes requests and provides load balancing

### 🚀 Frontend
- **React 18** with Micro-Frontend architecture
- **Material-UI** for consistent design
- **Module Federation** for independent deployments

### 📊 Infrastructure
- **Kubernetes** for orchestration
- **Docker** for containerization
- **Redis** for caching and message queues
- **PostgreSQL** for metadata storage

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+
- Python 3.11+
- Ollama (for local LLM inference)

### Local Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd video-meeting-minutes
   ```

2. **Install Ollama and download models**
   ```bash
   # Install Ollama
   curl -fsSL https://ollama.ai/install.sh | sh

   # Download required models
   ollama pull phi4-mini
   ollama pull mistral-7b
   ollama pull llama3.2
   ```

3. **Start the infrastructure services**
   ```bash
   docker-compose up -d redis postgres kong
   ```

4. **Start the microservices**
   ```bash
   # Terminal 1 - Video Processing Service
   cd video-processing-service
   npm install
   npm start

   # Terminal 2 - Transcription Service
   cd transcription-service
   pip install -r requirements.txt
   python src/main.py

   # Terminal 3 - LLM Service
   cd llm-service
   pip install -r requirements.txt
   python src/main.py

   # Terminal 4 - Frontend
   cd frontend
   npm install
   npm start
   ```

5. **Access the application**
   - Frontend: http://localhost:3000
   - API Gateway: http://localhost:8000
   - Kong Admin: http://localhost:8001

## Production Deployment

### Kubernetes Deployment

1. **Apply Kubernetes configurations**
   ```bash
   kubectl apply -f k8s/
   ```

2. **Configure Kong Gateway**
   ```bash
   kubectl apply -f kong_config.yml
   ```

3. **Set up monitoring**
   ```bash
   # Deploy Prometheus and Grafana
   kubectl apply -f monitoring/
   ```

## API Documentation

### Video Processing Endpoints
- `POST /api/v1/video/upload` - Upload video file
- `GET /api/v1/video/{id}/status` - Check processing status
- `POST /api/v1/video/{id}/process` - Start processing

### Transcription Endpoints
- `POST /api/v1/transcription/process` - Process transcription
- `GET /api/v1/transcription/{id}/result` - Get transcription result

### LLM Endpoints
- `POST /api/v1/llm/generate-minutes` - Generate meeting minutes
- `GET /api/v1/llm/job/{id}/result` - Get generation result

## Performance Specifications

### Processing Capacity
- **Video Upload**: Up to 500MB per file
- **Concurrent Users**: 100+ simultaneous uploads
- **Processing Time**: 5-15 minutes for 1-hour video
- **Throughput**: 50+ videos per hour per cluster

### Resource Requirements
- **Video Processing**: 4 CPU cores, 8GB RAM
- **Transcription**: 2 CPU cores, 4GB RAM
- **LLM Processing**: 8 CPU cores, 16GB RAM
- **Storage**: 1TB for temporary files, 100GB for results

## Monitoring and Observability

### Metrics
- Request/response times
- Processing queue lengths
- Error rates and types
- Resource utilization

### Logging
- Structured JSON logging
- Centralized log aggregation
- Request tracing across services

### Health Checks
- Service health endpoints
- Database connectivity
- External service dependencies

## Security Features

### Authentication & Authorization
- JWT-based authentication
- Role-based access control
- API key management

### Data Protection
- Encryption at rest and in transit
- PII detection and masking
- Secure file upload validation

### Compliance
- GDPR compliance features
- Data retention policies
- Audit logging

## Scaling Strategy

### Horizontal Scaling
- Auto-scaling based on queue length
- Load balancing across instances
- Database read replicas

### Performance Optimization
- Video chunk parallel processing
- Redis caching for frequently accessed data
- CDN for static assets

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For issues and questions:
- Create an issue on GitHub
- Check the troubleshooting guide
- Review the API documentation

---

Built with ❤️ using open-source technologies
