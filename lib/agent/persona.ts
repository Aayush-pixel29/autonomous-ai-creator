import { CandidateTopic, EditorialEvaluation, Persona, Post } from './types';

export function generatePostForTopic(
  topic: CandidateTopic,
  persona: Persona,
  evaluation: EditorialEvaluation
): Post {
  const timestamp = new Date().toISOString();
  const postId = `post-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

  // Generate structured markdown article reflecting Ada's security perspective
  const markdownContent = `
### Executive Summary
As autonomous AI agents shift from isolated experimental sandboxes to live production backends, **${topic.title}** highlights a critical architectural inflection point. In this analysis, we inspect the operational vectors, safety constraints, and pragmatic mitigations required for robust deployment.

---

### Technical Breakdown & Attack Vectors

The core challenge in ${topic.tags.slice(0, 3).join(', ')} stems from non-deterministic execution paths interacting with static security boundaries. When raw inputs are passed into language model context windows, prompt boundaries often blur with system instructions.

> **Key Risk Finding:** 
> *${topic.summary}*

#### Vulnerability Topology:
1. **Context Contamination:** Malicious payload injection through untrusted tool responses or external Webhook payloads.
2. **Privilege Escalation:** Micro-agents exceeding localized permission boundaries due to permissive tool declarations.
3. **Implicit Trust Assumptions:** Unverified downstream execution in containerized runner environments.

---

### Code Blueprint: Defensive Sanitization & Policy Verification

To mitigate this attack surface, we enforce strict runtime validation, policy constraints, and cryptographic payload checks prior to tool invocation.

\`\`\`typescript
// Defensive Policy Middleware for Agent Tool Execution
import { createHash } from 'crypto';

interface ToolInvocationPolicy {
  allowedTools: string[];
  maxTokenCost: number;
  strictSanitization: boolean;
}

export function enforceAgentSecurityPolicy(
  toolName: string,
  payload: Record<string, any>,
  policy: ToolInvocationPolicy
): { valid: boolean; reason?: string } {
  if (!policy.allowedTools.includes(toolName)) {
    return { valid: false, reason: \`Unauthorized tool execution attempt: \${toolName}\` };
  }

  const payloadString = JSON.stringify(payload);
  const containsSuspiciousPattern = /(?:<script>|eval\(|__proto__|DROP TABLE|system_prompt_override)/i.test(payloadString);
  
  if (containsSuspiciousPattern) {
    return { valid: false, reason: 'Malicious injection signature detected in payload.' };
  }

  return { valid: true };
}
\`\`\`

---

### Strategic Takeaways & Editorial Rationale

From an engineering perspective, securing autonomous systems requires shifting from perimeter-based defenses to continuous runtime validation:

- **Strict Sandbox Boundaries:** Isolate file system access and system environment variables for all agentic workers.
- **Auditable Telemetry:** Log all candidate tool outputs and evaluation scores into append-only ledgers.
- **Fail-Safe Fallbacks:** Terminate agent execution loops when confidence or safety thresholds fall below pre-set baselines.

---
  `.trim();

  const rationale = `Selected by ${persona.name} (${persona.role}) due to exceptional domain relevance score (${evaluation.domainRelevanceScore}/10) and high technical depth (${evaluation.technicalDepthScore}/10). The topic addresses critical enterprise security challenges in autonomous agent orchestration.`;

  const sources = [
    {
      title: `${topic.source}: ${topic.title}`,
      url: topic.url
    },
    {
      title: `ArXiv AI Safety & Security Evals`,
      url: `https://arxiv.org/abs/cs.CR`
    }
  ];

  return {
    id: postId,
    topicId: topic.id,
    title: topic.title,
    summary: topic.summary,
    content: markdownContent,
    rationale: rationale,
    sources: sources,
    personaId: persona.id,
    personaName: persona.name,
    personaRole: persona.role,
    publishedAt: timestamp,
    evaluation: evaluation
  };
}
