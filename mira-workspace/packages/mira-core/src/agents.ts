import type { AgentProfile } from "./contracts";

export const DEFAULT_MODEL = "deepseek-chat";

export const agentProfiles: AgentProfile[] = [
  {
    id: "mira",
    kind: "coordinator",
    name: "Mira Bot",
    description: "理解目标、拆解工作并协调合适的助手。",
    presetId: "mira-coordinator",
    skills: ["任务拆解", "团队协调", "进度跟踪"],
    preload: [{ kind: "instruction", ref: "personas/mira-coordinator" }],
    modelPolicy: { defaultModel: DEFAULT_MODEL, allowedModels: [DEFAULT_MODEL, "deepseek-reasoner", "kimi-k3.1-pro"] },
  },
  {
    id: "research",
    kind: "person",
    name: "选品调研",
    description: "研究市场、竞品和用户需求，给出有依据的结论。",
    presetId: "mira-research",
    skills: ["市场研究", "竞品分析", "用户洞察"],
    preload: [{ kind: "instruction", ref: "personas/product-research" }, { kind: "file", ref: "playbooks/amazon-research.md" }],
    modelPolicy: { defaultModel: "deepseek-reasoner", allowedModels: [DEFAULT_MODEL, "deepseek-reasoner"] },
  },
  {
    id: "product",
    kind: "person",
    name: "产品研发",
    description: "把业务目标转化为产品方案和可执行的研发计划。",
    presetId: "mira-product",
    skills: ["产品方案", "研发计划", "页面实现"],
    preload: [{ kind: "instruction", ref: "personas/product-engineering" }],
    modelPolicy: { defaultModel: "kimi-k3.1-pro", allowedModels: [DEFAULT_MODEL, "kimi-k3.1-pro"] },
  },
  {
    id: "commerce",
    kind: "person",
    name: "电商运营",
    description: "负责上新、文案、活动、评价和店铺经营。",
    presetId: "mira-commerce",
    skills: ["上架文案", "店铺运营", "活动规划"],
    preload: [{ kind: "instruction", ref: "personas/ecommerce-operator" }, { kind: "workspace", ref: "commerce" }],
    modelPolicy: { defaultModel: DEFAULT_MODEL, allowedModels: [DEFAULT_MODEL, "deepseek-reasoner"] },
  },
  {
    id: "commerce-team",
    kind: "team",
    name: "电商新品团队",
    description: "由 Mira 协调调研、产品和运营，共同完成新品上市。",
    presetId: "mira-coordinator",
    skills: ["新品上市", "跨职能协作"],
    members: [
      { agentId: "research", role: "市场与竞品调研" },
      { agentId: "product", role: "产品定义与页面实现" },
      { agentId: "commerce", role: "文案与店铺上新" },
    ],
    preload: [{ kind: "instruction", ref: "playbooks/new-product-launch" }],
    modelPolicy: { defaultModel: DEFAULT_MODEL, allowedModels: [DEFAULT_MODEL, "deepseek-reasoner", "kimi-k3.1-pro"], lockForMembers: false },
  },
];

export function getAgentProfile(agentId: string, profiles: AgentProfile[] = agentProfiles) {
  return profiles.find((profile) => profile.id === agentId);
}

export function getModelsForAgent(agentId: string, profiles: AgentProfile[] = agentProfiles) {
  return getAgentProfile(agentId, profiles)?.modelPolicy.allowedModels ?? [DEFAULT_MODEL];
}
