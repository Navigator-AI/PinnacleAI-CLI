# AI Provider Integration & LLM System

## Provider Architecture

### Supported Providers

Based on dependencies and source code analysis:

#### Primary Providers

1. **OpenAI**: GPT models via @ai-sdk/openai
2. **Anthropic**: Claude models via @ai-sdk/anthropic
3. **Google**: Gemini models via @ai-sdk/google
4. **Google Vertex**: Enterprise Google AI via @ai-sdk/google-vertex
5. **Amazon Bedrock**: AWS AI services via @ai-sdk/amazon-bedrock
6. **Azure**: Microsoft AI services via @ai-sdk/azure
7. **Mistral**: Mistral AI models via @ai-sdk/mistral
8. **xAI**: Grok models via @ai-sdk/xai

#### Additional Providers

1. **Cerebras**: @ai-sdk/cerebras
2. **Cohere**: @ai-sdk/cohere
3. **DeepInfra**: @ai-sdk/deepinfra
4. **Gateway**: @ai-sdk/gateway
5. **Groq**: @ai-sdk/groq
6. **Perplexity**: @ai-sdk/perplexity
7. **Together AI**: @ai-sdk/togetherai
8. **OpenRouter**: @openrouter/ai-sdk-provider
9. **OpenAI Compatible**: Custom endpoints via @ai-sdk/openai-compatible

### Provider Configuration

#### Configuration Structure

```typescript
interface ProviderConfig {
  options: Record<string, any>
  models?: string[]
  apiKey?: string
  baseURL?: string
  defaultModel?: string
}
```

#### Example Configuration

```json
{
  "provider": {
    "pinnacle": {
      "options": {}
    },
    "openai": {
      "apiKey": "sk-...",
      "defaultModel": "gpt-4"
    },
    "anthropic": {
      "apiKey": "sk-ant-...",
      "defaultModel": "claude-3-sonnet"
    }
  }
}
```

### Model Management

#### Model Discovery

- **Dynamic model listing**: Query providers for available models
- **Model capabilities**: Understand model features and limits
- **Cost optimization**: Select appropriate models for tasks

#### Model Selection Strategy

1. **Task-based selection**: Different models for different tasks
2. **Fallback mechanisms**: Switch providers on failure
3. **Performance optimization**: Balance speed vs quality
4. **Cost management**: Optimize for usage costs

### LLM Integration (`src/session/llm.ts`)

#### Core LLM Features

1. **Streaming responses**: Real-time response generation
2. **Context management**: Handle conversation context
3. **Token counting**: Track usage and limits
4. **Error handling**: Graceful failure recovery

#### Message Processing

```typescript
interface Message {
  role: "user" | "assistant" | "system"
  content: string
  metadata?: Record<string, any>
}
```

### Prompt Engineering

#### System Prompts (from `src/session/prompt/`)

1. **anthropic.txt**: Claude-specific prompts
2. **anthropic-20250930.txt**: Updated Claude prompts
3. **gemini.txt**: Google Gemini prompts
4. **codex.txt**: Code-focused prompts
5. **beast.txt**: Advanced capability prompts
6. **plan.txt**: Planning agent prompts
7. **qwen.txt**: Qwen model prompts

#### Prompt Features

- **Agent-specific prompts**: Different prompts per agent type
- **Task-specific prompts**: Specialized prompts for different tasks
- **Dynamic prompt injection**: Context-aware prompt modification
- **Prompt versioning**: Track and update prompts over time

### Authentication System

#### Provider Authentication

1. **API Keys**: Standard API key authentication
2. **OAuth**: OAuth2 flow for supported providers
3. **Enterprise SSO**: Single sign-on for enterprise users
4. **Token management**: Secure token storage and rotation

#### Authentication Flow

```typescript
interface AuthProvider {
  authenticate(): Promise<AuthResult>
  refresh(): Promise<AuthResult>
  revoke(): Promise<void>
}
```

### Usage Tracking & Analytics

#### Metrics Collection

1. **Token usage**: Track input/output tokens
2. **Request counts**: Monitor API calls
3. **Response times**: Measure performance
4. **Error rates**: Track failure rates
5. **Cost tracking**: Monitor spending

#### Analytics Features

- **Usage reports**: Generate usage summaries
- **Cost analysis**: Break down costs by provider/model
- **Performance monitoring**: Track response times
- **Error analysis**: Identify common failure patterns

### Provider-Specific Features

#### OpenAI Integration

- **Function calling**: Tool use capabilities
- **Vision models**: Image analysis support
- **Code models**: Specialized code generation
- **Fine-tuning**: Custom model support

#### Anthropic Integration

- **Constitutional AI**: Safety-focused responses
- **Long context**: Extended context windows
- **Tool use**: Function calling capabilities
- **Streaming**: Real-time response generation

#### Google Integration

- **Multimodal**: Text, image, and code support
- **Safety filters**: Content safety controls
- **Grounding**: Web search integration
- **Code execution**: Built-in code running

### Error Handling & Resilience

#### Error Types

1. **Rate limiting**: Handle API rate limits
2. **Authentication errors**: Token expiration/invalid
3. **Network errors**: Connection failures
4. **Model errors**: Model-specific failures
5. **Content filtering**: Safety filter triggers

#### Resilience Strategies

1. **Retry logic**: Exponential backoff for transient errors
2. **Provider fallback**: Switch providers on failure
3. **Circuit breakers**: Prevent cascade failures
4. **Graceful degradation**: Continue with reduced functionality
