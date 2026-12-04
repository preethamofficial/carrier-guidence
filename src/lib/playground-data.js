/**
 * Resource catalogues for the Azure and AWS design playgrounds.
 * `container: true` resources can hold other resources; `parents` limits nesting.
 */

const regionOptions = [
  'eastus',
  'westeurope',
  'northeurope',
  'uksouth',
  'westus2',
  'centralindia',
  'australiaeast',
  'southeastasia',
];

const f = (key, label, def, help, options) => ({ key, label, def, help, options });

export const azure = {
  id: 'azure',
  label: 'Azure',
  pageTitle: 'Azure Design Playground',
  heading: 'Design your Azure environment',
  intro:
    'Drag a Tenant from the right onto this board to begin, then build inside it: subscription → resource group → resources. Or start from a template.',
  categories: [
    { id: 'core', label: 'Start here: hierarchy', color: 'blue' },
    { id: 'identity', label: 'Identity (Microsoft Entra ID)', color: 'violet' },
    { id: 'governance', label: 'Governance & cost', color: 'pink' },
    { id: 'networking', label: 'Networking', color: 'cyan' },
    { id: 'compute', label: 'Compute', color: 'orange' },
    { id: 'containers', label: 'Containers & app hosting', color: 'teal' },
    { id: 'storage', label: 'Storage', color: 'amber' },
    { id: 'databases', label: 'Databases', color: 'green' },
    { id: 'integration', label: 'Integration & messaging', color: 'indigo' },
    { id: 'ai', label: 'AI & machine learning', color: 'violet' },
    { id: 'analytics', label: 'Analytics', color: 'rose' },
    { id: 'security', label: 'Security & monitoring', color: 'red' },
    { id: 'external', label: 'Outside Azure', color: 'slate' },
  ],
  resources: [
    // hierarchy
    { id: 'tenant', name: 'Tenant', cat: 'core', container: true, parents: ['root'], icon: 'hexagon', size: [620, 420], desc: 'Your organisation in Microsoft Entra ID. Holds every identity, and every subscription trusts exactly one tenant.', fields: [f('domain', 'Primary domain', 'contoso.onmicrosoft.com', 'Every tenant gets a free *.onmicrosoft.com domain.')] },
    { id: 'management-group', name: 'Management group', cat: 'core', container: true, parents: ['tenant'], icon: 'folder', size: [420, 300], desc: 'A node in the management hierarchy used to apply policy and access at scale across subscriptions.', fields: [] },
    { id: 'subscription', name: 'Subscription', cat: 'core', container: true, parents: ['tenant', 'management-group'], icon: 'key', size: [520, 360], desc: 'The billing and quota boundary. Resources live in resource groups inside a subscription.', fields: [f('offer', 'Offer', 'Pay-as-you-go', 'The billing offer behind the subscription.')] },
    { id: 'resource-group', name: 'Resource group', cat: 'core', container: true, parents: ['subscription'], icon: 'cube', size: [440, 300], desc: 'A container for resources that share a lifecycle: deploy, manage and delete them together.', fields: [f('region', 'Region', 'eastus', 'Metadata region for the group; resources can live elsewhere.', regionOptions)] },
    { id: 'resource-lock', name: 'Resource lock', cat: 'governance', parents: ['subscription', 'resource-group'], icon: 'lock', desc: 'Prevents accidental deletion (CanNotDelete) or any change (ReadOnly) of a resource.', fields: [f('level', 'Lock level', 'CanNotDelete', 'Delete protection is the safest default for production.', ['CanNotDelete', 'ReadOnly'])] },
    // identity
    { id: 'user', name: 'User', cat: 'identity', parents: ['tenant'], icon: 'user', desc: 'A person who signs in to the tenant.', fields: [f('upn', 'User principal name', 'alex@contoso.com', 'The sign-in name.')] },
    { id: 'group', name: 'Group', cat: 'identity', parents: ['tenant'], icon: 'users', desc: 'A collection of users used to grant access once instead of per person.', fields: [] },
    { id: 'managed-identity', name: 'Managed identity', cat: 'identity', parents: ['resource-group', 'tenant'], icon: 'shield', desc: 'An identity Azure manages for you, so a service authenticates without storing secrets.', fields: [f('kind', 'Type', 'System-assigned', 'System-assigned dies with the resource; user-assigned can be shared.', ['System-assigned', 'User-assigned'])] },
    { id: 'app-registration', name: 'App registration', cat: 'identity', parents: ['tenant'], icon: 'api', desc: 'The definition of an application in Entra ID: client id, redirect URIs, permissions.', fields: [] },
    { id: 'conditional-access', name: 'Conditional Access policy', cat: 'identity', parents: ['tenant'], icon: 'filter', desc: 'If-this-then-that rules for sign-ins (MFA, compliant device, location).', fields: [] },
    // governance
    { id: 'policy', name: 'Policy assignment', cat: 'governance', parents: ['management-group', 'subscription', 'resource-group'], icon: 'doc', desc: 'Enforces rules such as allowed regions, required tags or blocked SKUs.', fields: [f('effect', 'Effect', 'Deny', 'Deny blocks deployment; Audit only reports.', ['Deny', 'Audit', 'Append'])] },
    { id: 'budget', name: 'Budget', cat: 'governance', parents: ['subscription', 'resource-group'], icon: 'chart', desc: 'A spend threshold with alerts.', fields: [f('amount', 'Monthly amount (USD)', '500', 'Alert thresholds are percentages of this.')] },
    { id: 'defender', name: 'Microsoft Defender for Cloud', cat: 'governance', parents: ['subscription'], icon: 'shield', desc: 'Posture management and threat protection for cloud workloads.', fields: [] },
    // networking
    { id: 'vnet', name: 'Virtual network', cat: 'networking', parents: ['resource-group'], icon: 'network', desc: 'A private network with your own address space, split into subnets.', fields: [f('addressSpace', 'Address space', '10.0.0.0/16', 'Plan the space so it never overlaps on-premises.'), f('region', 'Region', 'eastus', 'A VNet is regional.', regionOptions)] },
    { id: 'subnet', name: 'Subnet', cat: 'networking', parents: ['vnet'], icon: 'layers', desc: 'A slice of the VNet address space, with its own NSG and delegation.', fields: [f('addressPrefix', 'Address prefix', '10.0.1.0/24', 'Each subnet must be unique inside the VNet.')] },
    { id: 'nsg', name: 'Network security group', cat: 'networking', parents: ['subnet', 'resource-group'], icon: 'filter', desc: 'Allow/deny rules for traffic in and out of subnets and NICs.', fields: [] },
    { id: 'public-ip', name: 'Public IP address', cat: 'networking', parents: ['resource-group'], icon: 'globe', desc: 'A public address for a load balancer, gateway or VM.', fields: [f('sku', 'SKU', 'Standard', 'Standard is zone-redundant and secure by default.', ['Basic', 'Standard'])] },
    { id: 'lb', name: 'Load balancer', cat: 'networking', parents: ['resource-group'], icon: 'scale', desc: 'Layer-4 load balancing across VMs and scale sets in a backend pool.', fields: [] },
    { id: 'app-gateway', name: 'Application Gateway', cat: 'networking', parents: ['resource-group'], icon: 'api', desc: 'Layer-7 load balancer with TLS termination, path routing and WAF.', fields: [] },
    { id: 'front-door', name: 'Azure Front Door', cat: 'networking', parents: ['resource-group'], icon: 'globe', desc: 'Global edge routing, caching and WAF in front of regional back ends.', fields: [] },
    { id: 'firewall', name: 'Azure Firewall', cat: 'networking', parents: ['subnet', 'resource-group'], icon: 'shield', desc: 'Managed, stateful network firewall with FQDN filtering.', fields: [] },
    { id: 'bastion', name: 'Azure Bastion', cat: 'networking', parents: ['subnet', 'resource-group'], icon: 'monitor', desc: 'Browser-based SSH/RDP without exposing VM public IPs.', fields: [] },
    { id: 'dns', name: 'Private DNS zone', cat: 'networking', parents: ['resource-group'], icon: 'hash', desc: 'Name resolution for private endpoints and internal services.', fields: [] },
    // compute
    { id: 'vm', name: 'Virtual machine', cat: 'compute', parents: ['resource-group', 'subnet'], icon: 'server', desc: 'A full Windows or Linux server you control, including the operating system.', fields: [f('size', 'Size', 'Standard_D2s_v5', 'Start small and resize when metrics justify it.'), f('region', 'Region', 'eastus', 'Keep the VM in the same region as its data.', regionOptions)] },
    { id: 'vmss', name: 'VM scale set', cat: 'compute', parents: ['resource-group', 'subnet'], icon: 'layers', desc: 'Identical VMs scaled by rules, behind a load balancer.', fields: [f('instances', 'Minimum instances', '2', 'Two instances keep the app available during a reboot.')] },
    { id: 'disk', name: 'Managed disk', cat: 'compute', parents: ['resource-group'], icon: 'database', desc: 'Block storage attached to a VM, in tiers from HDD to Ultra.', fields: [f('sku', 'Tier', 'Premium SSD', 'Premium for databases, Standard for file/backup.', ['Standard HDD', 'Standard SSD', 'Premium SSD', 'Ultra Disk'])] },
    // containers / hosting
    { id: 'app-service', name: 'App Service', cat: 'containers', parents: ['resource-group'], icon: 'cloud', desc: 'Managed web hosting for apps and APIs, with slots and autoscale.', fields: [f('plan', 'Plan', 'P1v3', 'The plan decides CPU, memory and scaling.'), f('region', 'Region', 'eastus', '', regionOptions)] },
    { id: 'functions', name: 'Azure Functions', cat: 'containers', parents: ['resource-group'], icon: 'bolt', desc: 'Event-driven serverless code that scales from zero.', fields: [f('runtime', 'Runtime', 'node', '', ['node', 'python', 'dotnet', 'java'])] },
    { id: 'aks', name: 'AKS cluster', cat: 'containers', parents: ['resource-group'], icon: 'container', desc: 'Managed Kubernetes control plane with node pools you own.', fields: [f('nodes', 'Node count', '3', 'Three nodes survive one node failure.'), f('region', 'Region', 'eastus', '', regionOptions)] },
    { id: 'acr', name: 'Container registry', cat: 'containers', parents: ['resource-group'], icon: 'package', desc: 'Private OCI registry for images and Helm charts.', fields: [] },
    { id: 'container-apps', name: 'Container Apps', cat: 'containers', parents: ['resource-group'], icon: 'container', desc: 'Serverless containers with scale-to-zero and revisions.', fields: [] },
    // storage
    { id: 'storage-account', name: 'Storage account', cat: 'storage', parents: ['resource-group'], icon: 'package', desc: 'The namespace for blobs, files, queues and tables.', fields: [f('sku', 'Redundancy', 'Standard_LRS', 'Use ZRS or GRS when data must survive a region failure.', ['Standard_LRS', 'Standard_ZRS', 'Standard_GRS', 'Premium_LRS']), f('kind', 'Kind', 'StorageV2', '', ['StorageV2', 'BlobStorage', 'FileStorage'])] },
    { id: 'blob', name: 'Blob container', cat: 'storage', parents: ['storage-account'], icon: 'folder', desc: 'A container for unstructured objects: images, backups, documents.', fields: [f('access', 'Public access', 'Private', 'Private keeps every object behind auth.', ['Private', 'Blob', 'Container'])] },
    { id: 'file-share', name: 'File share', cat: 'storage', parents: ['storage-account'], icon: 'folder', desc: 'An SMB/NFS share for lift-and-shift file workloads.', fields: [] },
    { id: 'queue', name: 'Storage queue', cat: 'storage', parents: ['storage-account'], icon: 'list', desc: 'Simple, cheap messaging for decoupling components.', fields: [] },
    // databases
    { id: 'sql', name: 'Azure SQL Database', cat: 'databases', parents: ['resource-group'], icon: 'database', desc: 'Fully managed SQL Server engine with built-in HA and backups.', fields: [f('tier', 'Tier', 'General Purpose', 'Business Critical adds in-memory and read replicas.', ['Basic', 'Standard', 'General Purpose', 'Business Critical']), f('region', 'Region', 'eastus', '', regionOptions)] },
    { id: 'cosmos', name: 'Azure Cosmos DB', cat: 'databases', parents: ['resource-group'], icon: 'globe', desc: 'Globally distributed, multi-model NoSQL with tunable consistency.', fields: [f('api', 'API', 'SQL', '', ['SQL', 'MongoDB', 'Cassandra', 'Gremlin', 'Table']), f('consistency', 'Consistency', 'Session', '', ['Strong', 'Bounded staleness', 'Session', 'Consistent prefix', 'Eventual'])] },
    { id: 'postgres', name: 'PostgreSQL flexible server', cat: 'databases', parents: ['resource-group'], icon: 'database', desc: 'Managed open-source PostgreSQL, with pgvector for embeddings.', fields: [f('version', 'Version', '16', '', ['13', '14', '15', '16'])] },
    { id: 'redis', name: 'Azure Cache for Redis', cat: 'databases', parents: ['resource-group'], icon: 'bolt', desc: 'In-memory cache for sessions, rate limits and hot reads.', fields: [f('tier', 'Tier', 'Standard C1', '', ['Basic C0', 'Standard C1', 'Premium P1'])] },
    // integration
    { id: 'service-bus', name: 'Service Bus namespace', cat: 'integration', parents: ['resource-group'], icon: 'queue', desc: 'Enterprise messaging with queues, topics and dead-lettering.', fields: [f('tier', 'Tier', 'Standard', 'Premium adds isolation and larger messages.', ['Basic', 'Standard', 'Premium'])] },
    { id: 'event-grid', name: 'Event Grid topic', cat: 'integration', parents: ['resource-group'], icon: 'network', desc: 'Push-based reactive events from resources and custom sources.', fields: [] },
    { id: 'event-hubs', name: 'Event Hubs namespace', cat: 'integration', parents: ['resource-group'], icon: 'chart', desc: 'High-throughput event streaming for telemetry and clickstreams.', fields: [f('partitions', 'Partitions', '4', 'Partitions cap parallel readers.')] },
    { id: 'apim', name: 'API Management', cat: 'integration', parents: ['resource-group'], icon: 'api', desc: 'Gateway for APIs: keys, quotas, versioning, and an AI gateway in front of models.', fields: [f('tier', 'Tier', 'Developer', '', ['Developer', 'Basic', 'Standard', 'Premium'])] },
    // ai
    { id: 'openai', name: 'Azure OpenAI', cat: 'ai', parents: ['resource-group'], icon: 'sparkle', desc: 'Hosted OpenAI models with private networking, content filters and quotas.', fields: [f('model', 'Deployment model', 'gpt-4o', 'Deployments pin a model version.', ['gpt-4o', 'gpt-4o-mini', 'o3-mini', 'text-embedding-3-large']), f('region', 'Region', 'eastus', '', regionOptions)] },
    { id: 'ai-search', name: 'Azure AI Search', cat: 'ai', parents: ['resource-group'], icon: 'search', desc: 'Keyword + vector + hybrid search index used for RAG grounding.', fields: [f('tier', 'Tier', 'Standard', '', ['Free', 'Basic', 'Standard', 'Standard2'])] },
    { id: 'foundry', name: 'Microsoft Foundry', cat: 'ai', parents: ['resource-group'], icon: 'brain', desc: 'Project workspace for agents, evaluations and model catalogues.', fields: [] },
    { id: 'content-safety', name: 'Content Safety', cat: 'ai', parents: ['resource-group'], icon: 'shield', desc: 'Classifies harmful text and images in prompts and responses.', fields: [] },
    // analytics
    { id: 'synapse', name: 'Synapse workspace', cat: 'analytics', parents: ['resource-group'], icon: 'chart', desc: 'Analytics warehouse with SQL pools and Spark.', fields: [] },
    { id: 'databricks', name: 'Azure Databricks', cat: 'analytics', parents: ['resource-group'], icon: 'grid', desc: 'Managed Spark notebooks and jobs.', fields: [] },
    { id: 'data-factory', name: 'Azure Data Factory', cat: 'analytics', parents: ['resource-group'], icon: 'pipeline', desc: 'Orchestrates data movement and transformation pipelines.', fields: [] },
    // security
    { id: 'key-vault', name: 'Key Vault', cat: 'security', parents: ['resource-group'], icon: 'key', desc: 'Secrets, keys and certificates with access policy or RBAC.', fields: [f('sku', 'SKU', 'Standard', 'Premium adds HSM-backed keys.', ['Standard', 'Premium'])] },
    { id: 'log-analytics', name: 'Log Analytics workspace', cat: 'security', parents: ['resource-group'], icon: 'monitor', desc: 'Central store for logs and metrics queried with KQL.', fields: [] },
    { id: 'app-insights', name: 'Application Insights', cat: 'security', parents: ['resource-group'], icon: 'chart', desc: 'APM for requests, dependencies, traces and evaluations.', fields: [] },
    { id: 'sentinel', name: 'Microsoft Sentinel', cat: 'security', parents: ['resource-group'], icon: 'eye', desc: 'SIEM and SOAR built on Log Analytics.', fields: [] },
    // external
    { id: 'internet', name: 'Internet users', cat: 'external', parents: ['root'], icon: 'globe', desc: 'Clients on the public internet.', fields: [] },
    { id: 'onprem', name: 'On-premises network', cat: 'external', parents: ['root'], icon: 'server', desc: 'Your datacentre, reached over VPN or ExpressRoute.', fields: [] },
    { id: 'cicd', name: 'CI/CD pipeline', cat: 'external', parents: ['root'], icon: 'pipeline', desc: 'GitHub Actions or Azure DevOps deploying into the subscription.', fields: [] },
    { id: 'saas', name: 'External service / API', cat: 'external', parents: ['root'], icon: 'api', desc: 'A third-party API the workload calls.', fields: [] },
  ],
  templates: [
    {
      id: 'web-app',
      name: 'Web app with SQL and Key Vault',
      desc: 'App Service, Azure SQL, a storage account and Key Vault in one resource group, behind a VNet.',
      nodes: [
        { key: 't', type: 'tenant', x: 40, y: 40, name: 'Contoso' },
        { key: 's', type: 'subscription', parent: 't', x: 70, y: 90, name: 'Contoso Production' },
        { key: 'rg', type: 'resource-group', parent: 's', x: 100, y: 140, name: 'rg-web-prod' },
        { key: 'app', type: 'app-service', parent: 'rg', x: 150, y: 230, name: 'app-contoso-web' },
        { key: 'sql', type: 'sql', parent: 'rg', x: 400, y: 230, name: 'sql-contoso' },
        { key: 'kv', type: 'key-vault', parent: 'rg', x: 150, y: 360, name: 'kv-contoso' },
        { key: 'st', type: 'storage-account', parent: 'rg', x: 400, y: 360, name: 'stcontoso' },
      ],
      links: [['app', 'sql'], ['app', 'kv']],
    },
    {
      id: 'ai-agent',
      name: 'Production AI agent',
      desc: 'Front Door → APIM gateway → Container Apps agent → Azure OpenAI + AI Search, with Key Vault, Cosmos DB and App Insights.',
      nodes: [
        { key: 't', type: 'tenant', x: 40, y: 40, name: 'Contoso' },
        { key: 's', type: 'subscription', parent: 't', x: 70, y: 90, name: 'Contoso AI' },
        { key: 'rg', type: 'resource-group', parent: 's', x: 100, y: 140, name: 'rg-agents-prod' },
        { key: 'fd', type: 'front-door', parent: 'rg', x: 140, y: 220, name: 'afd-agents' },
        { key: 'apim', type: 'apim', parent: 'rg', x: 360, y: 220, name: 'apim-agents' },
        { key: 'ca', type: 'container-apps', parent: 'rg', x: 140, y: 350, name: 'ca-agent' },
        { key: 'oai', type: 'openai', parent: 'rg', x: 380, y: 340, name: 'oai-contoso' },
        { key: 'srch', type: 'ai-search', parent: 'rg', x: 380, y: 450, name: 'srch-contoso' },
        { key: 'kv', type: 'key-vault', parent: 'rg', x: 140, y: 470, name: 'kv-agents' },
        { key: 'db', type: 'cosmos', parent: 'rg', x: 600, y: 450, name: 'cosmos-memory' },
      ],
      links: [['fd', 'apim'], ['apim', 'ca'], ['ca', 'oai'], ['ca', 'srch'], ['ca', 'db']],
    },
    {
      id: 'hub-spoke',
      name: 'Hub-and-spoke network',
      desc: 'A hub VNet with firewall and Bastion, two spoke VNets and VMs behind an internal load balancer.',
      nodes: [
        { key: 't', type: 'tenant', x: 40, y: 40, name: 'Contoso' },
        { key: 'rg', type: 'resource-group', parent: 't', x: 70, y: 90, name: 'rg-network' },
        { key: 'hub', type: 'vnet', parent: 'rg', x: 100, y: 150, name: 'vnet-hub' },
        { key: 'fw', type: 'firewall', parent: 'hub', x: 140, y: 220, name: 'fw-hub' },
        { key: 'bas', type: 'bastion', parent: 'hub', x: 380, y: 220, name: 'bas-hub' },
        { key: 'spoke1', type: 'vnet', parent: 'rg', x: 100, y: 380, name: 'vnet-spoke-a' },
        { key: 'spoke2', type: 'vnet', parent: 'rg', x: 480, y: 380, name: 'vnet-spoke-b' },
        { key: 'vm1', type: 'vm', parent: 'spoke1', x: 140, y: 450, name: 'vm-app-01' },
        { key: 'vm2', type: 'vm', parent: 'spoke2', x: 520, y: 450, name: 'vm-app-02' },
        { key: 'lb', type: 'lb', parent: 'rg', x: 300, y: 560, name: 'ilb-app' },
      ],
      links: [['hub', 'spoke1'], ['hub', 'spoke2'], ['vm1', 'lb'], ['vm2', 'lb']],
    },
  ],
  checks: [
    (s) => (s.nodes.some((n) => n.type === 'tenant') ? null : { level: 'error', title: 'No tenant yet', detail: 'Every Azure design starts with a tenant. Add one, or start from a template.' }),
    (s) =>
      s.nodes.some((n) => n.type === 'resource-group') && !s.nodes.some((n) => n.type === 'subscription')
        ? { level: 'error', title: 'Resource group without a subscription', detail: 'Resource groups live inside a subscription. Add a subscription to the tenant first.' }
        : null,
    (s) => {
      const loose = s.nodes.filter((n) => !['tenant', 'management-group', 'subscription', 'resource-group', 'internet', 'onprem', 'cicd', 'saas'].includes(n.type) && !n.parentId);
      return loose.length ? { level: 'warn', title: `${loose.length} resource(s) outside a resource group`, detail: 'Resources outside a resource group cannot be managed or deleted as a unit.', items: loose.map((n) => n.name) } : null;
    },
    (s) =>
      s.nodes.some((n) => n.type === 'vm') && !s.nodes.some((n) => n.type === 'nsg' || n.type === 'bastion')
        ? { level: 'warn', title: 'Virtual machines need a network control', detail: 'Add a network security group (or Bastion for admin access) so VMs are not open to the internet.' }
        : null,
    (s) =>
      s.nodes.some((n) => n.type === 'openai') && !s.nodes.some((n) => n.type === 'key-vault')
        ? { level: 'warn', title: 'Model access without a key store', detail: 'Prefer managed identity; if keys are used, store them in Key Vault rather than app settings.' }
        : null,
    (s) =>
      s.nodes.some((n) => ['openai', 'ai-search', 'foundry'].includes(n.type)) && !s.nodes.some((n) => n.type === 'app-insights' || n.type === 'log-analytics')
        ? { level: 'warn', title: 'AI workload without observability', detail: 'Add Application Insights or a Log Analytics workspace to trace prompts, tool calls and costs.' }
        : null,
    (s) => {
      const regions = new Set(s.nodes.filter((n) => n.cfg?.region).map((n) => n.cfg.region));
      return regions.size > 1 ? { level: 'warn', title: 'Resources span several regions', detail: `Found ${[...regions].join(', ')}. Cross-region traffic is billed and slower; keep a workload together unless you need DR.` } : null;
    },
    (s) => {
      const empty = s.nodes.filter((n) => n.container && !s.nodes.some((c) => c.parentId === n.uid));
      return empty.length ? { level: 'warn', title: `${empty.length} empty container(s)`, detail: 'Containers with nothing inside are usually leftovers.', items: empty.map((n) => n.name) } : null;
    },
    (s) => {
      const unnamed = s.nodes.filter((n) => !n.name || /^(tenant|subscription|resource-group|virtual-machine|resource)$/i.test(n.name));
      return unnamed.length ? { level: 'warn', title: 'Give every resource a real name', detail: 'Names appear in billing, alerts and the portal. Use a convention such as rg-app-env.', items: unnamed.map((n) => n.type) } : null;
    },
  ],
};

const awsRegions = ['us-east-1', 'us-west-2', 'eu-west-1', 'eu-central-1', 'ap-south-1', 'ap-southeast-2'];

export const aws = {
  id: 'aws',
  label: 'AWS',
  pageTitle: 'AWS Design Playground',
  heading: 'Design your AWS environment',
  intro:
    'Start with an AWS account, then add a VPC and place your services inside it. Or start from a template and adapt it.',
  categories: [
    { id: 'core', label: 'Start here: hierarchy', color: 'blue' },
    { id: 'identity', label: 'Identity & access', color: 'violet' },
    { id: 'networking', label: 'Networking', color: 'cyan' },
    { id: 'compute', label: 'Compute', color: 'orange' },
    { id: 'storage', label: 'Storage', color: 'amber' },
    { id: 'databases', label: 'Databases', color: 'green' },
    { id: 'integration', label: 'Integration', color: 'indigo' },
    { id: 'security', label: 'Security & monitoring', color: 'red' },
    { id: 'ai', label: 'AI & analytics', color: 'rose' },
    { id: 'external', label: 'Outside AWS', color: 'slate' },
  ],
  resources: [
    { id: 'account', name: 'AWS account', cat: 'core', container: true, parents: ['root'], icon: 'hexagon', size: [640, 430], desc: 'The top-level billing and security boundary in AWS Organizations.', fields: [f('org', 'Organization', 'Contoso', 'Accounts nest inside organizational units.')] },
    { id: 'ou', name: 'Organizational unit', cat: 'core', container: true, parents: ['account'], icon: 'folder', size: [430, 300], desc: 'A group of accounts that share service control policies.', fields: [] },
    { id: 'vpc', name: 'VPC', cat: 'networking', container: true, parents: ['account', 'ou'], icon: 'network', size: [500, 340], desc: 'An isolated virtual network with a CIDR block, subnets and route tables.', fields: [f('cidr', 'CIDR block', '10.0.0.0/16', 'Never overlap with other VPCs or on-premises.'), f('region', 'Region', 'us-east-1', '', awsRegions)] },
    { id: 'subnet', name: 'Subnet', cat: 'networking', parents: ['vpc'], icon: 'layers', desc: 'A public or private slice of the VPC, tied to one availability zone.', fields: [f('type', 'Type', 'Private', 'Public subnets route to an internet gateway.', ['Public', 'Private']), f('cidr', 'CIDR block', '10.0.1.0/24', '')] },
    { id: 'igw', name: 'Internet gateway', cat: 'networking', parents: ['vpc'], icon: 'globe', desc: 'Allows public subnets to reach the internet.', fields: [] },
    { id: 'nat', name: 'NAT gateway', cat: 'networking', parents: ['subnet'], icon: 'arrowUpRight', desc: 'Outbound-only internet access for private subnets.', fields: [] },
    { id: 'alb', name: 'Application Load Balancer', cat: 'networking', parents: ['subnet'], icon: 'scale', desc: 'Layer-7 routing across targets in multiple AZs.', fields: [] },
    { id: 'cloudfront', name: 'CloudFront', cat: 'networking', parents: ['account'], icon: 'globe', desc: 'Global CDN with TLS, caching and WAF at the edge.', fields: [] },
    { id: 'route53', name: 'Route 53', cat: 'networking', parents: ['account'], icon: 'hash', desc: 'DNS with health checks and routing policies.', fields: [] },
    { id: 'security-group', name: 'Security group', cat: 'networking', parents: ['vpc', 'subnet'], icon: 'shield', desc: 'Stateful allow-only firewall rules attached to ENIs.', fields: [] },
    { id: 'waf', name: 'AWS WAF', cat: 'security', parents: ['cloudfront', 'alb', 'account'], icon: 'shield', desc: 'Web ACL rules that block common attacks.', fields: [] },
    { id: 'iam-role', name: 'IAM role', cat: 'identity', parents: ['account'], icon: 'key', desc: 'Temporary credentials a service can assume — no stored secrets.', fields: [] },
    { id: 'iam-user', name: 'IAM user', cat: 'identity', parents: ['account'], icon: 'user', desc: 'A long-lived identity for a human or legacy tool.', fields: [] },
    { id: 'iam-policy', name: 'IAM policy', cat: 'identity', parents: ['account'], icon: 'doc', desc: 'A JSON document granting or denying actions on resources.', fields: [] },
    { id: 'ec2', name: 'EC2 instance', cat: 'compute', parents: ['subnet', 'vpc'], icon: 'server', desc: 'A virtual server with full OS control.', fields: [f('type', 'Instance type', 't3.medium', '', ['t3.micro', 't3.medium', 'm6i.large', 'c6i.xlarge'])] },
    { id: 'asg', name: 'Auto Scaling group', cat: 'compute', parents: ['vpc'], icon: 'layers', desc: 'Keeps a fleet at the right size across AZs.', fields: [] },
    { id: 'lambda', name: 'Lambda function', cat: 'compute', parents: ['vpc', 'account'], icon: 'bolt', desc: 'Event-driven serverless functions with per-millisecond billing.', fields: [f('runtime', 'Runtime', 'nodejs20.x', '', ['nodejs20.x', 'python3.12', 'java21', 'dotnet8'])] },
    { id: 'ecs', name: 'ECS / Fargate service', cat: 'compute', parents: ['vpc', 'subnet'], icon: 'container', desc: 'Managed container orchestration without nodes to patch.', fields: [] },
    { id: 'eks', name: 'EKS cluster', cat: 'compute', parents: ['vpc'], icon: 'container', desc: 'Managed Kubernetes control plane.', fields: [] },
    { id: 's3', name: 'S3 bucket', cat: 'storage', parents: ['account'], icon: 'package', desc: 'Object storage with eleven nines of durability.', fields: [f('versioning', 'Versioning', 'Enabled', 'Versioning protects against overwrites and deletes.', ['Enabled', 'Suspended'])] },
    { id: 'ebs', name: 'EBS volume', cat: 'storage', parents: ['ec2', 'account'], icon: 'database', desc: 'Block storage attached to one EC2 instance in one AZ.', fields: [] },
    { id: 'efs', name: 'EFS file system', cat: 'storage', parents: ['account'], icon: 'folder', desc: 'Shared NFS file system for many instances.', fields: [] },
    { id: 'rds', name: 'RDS instance', cat: 'databases', parents: ['subnet', 'account'], icon: 'database', desc: 'Managed relational database with automated backups.', fields: [f('engine', 'Engine', 'PostgreSQL', '', ['PostgreSQL', 'MySQL', 'MariaDB', 'SQL Server', 'Aurora']), f('multiAz', 'Multi-AZ', 'Yes', 'Multi-AZ gives a standby in another AZ.', ['Yes', 'No'])] },
    { id: 'dynamodb', name: 'DynamoDB table', cat: 'databases', parents: ['account'], icon: 'bolt', desc: 'Serverless key-value store with single-digit millisecond reads.', fields: [] },
    { id: 'elasticache', name: 'ElastiCache', cat: 'databases', parents: ['subnet'], icon: 'refresh', desc: 'Managed Redis or Memcached for caching and sessions.', fields: [] },
    { id: 'sqs', name: 'SQS queue', cat: 'integration', parents: ['account'], icon: 'queue', desc: 'Durable queue that decouples producers from consumers.', fields: [f('type', 'Queue type', 'Standard', 'FIFO preserves order at lower throughput.', ['Standard', 'FIFO'])] },
    { id: 'sns', name: 'SNS topic', cat: 'integration', parents: ['account'], icon: 'network', desc: 'Pub/sub fan-out to queues, Lambdas and HTTPS endpoints.', fields: [] },
    { id: 'eventbridge', name: 'EventBridge bus', cat: 'integration', parents: ['account'], icon: 'pipeline', desc: 'Event routing with rules, schedules and schema registry.', fields: [] },
    { id: 'api-gateway', name: 'API Gateway', cat: 'integration', parents: ['account'], icon: 'api', desc: 'Managed REST/HTTP APIs with auth, throttling and stages.', fields: [] },
    { id: 'step-functions', name: 'Step Functions', cat: 'integration', parents: ['account'], icon: 'path', desc: 'Visual state machine for long-running workflows.', fields: [] },
    { id: 'kms', name: 'KMS key', cat: 'security', parents: ['account'], icon: 'key', desc: 'Managed encryption keys with rotation and audit.', fields: [] },
    { id: 'secrets-manager', name: 'Secrets Manager', cat: 'security', parents: ['account'], icon: 'lock', desc: 'Secret storage with automatic rotation.', fields: [] },
    { id: 'cloudwatch', name: 'CloudWatch', cat: 'security', parents: ['account'], icon: 'monitor', desc: 'Metrics, logs, alarms and dashboards.', fields: [] },
    { id: 'cloudtrail', name: 'CloudTrail', cat: 'security', parents: ['account'], icon: 'eye', desc: 'Account-level API audit trail.', fields: [] },
    { id: 'bedrock', name: 'Amazon Bedrock', cat: 'ai', parents: ['account'], icon: 'sparkle', desc: 'Managed access to foundation models with guardrails.', fields: [] },
    { id: 'sagemaker', name: 'SageMaker', cat: 'ai', parents: ['vpc', 'account'], icon: 'brain', desc: 'Build, train and host models.', fields: [] },
    { id: 'kinesis', name: 'Kinesis stream', cat: 'ai', parents: ['account'], icon: 'chart', desc: 'Real-time streaming data for analytics.', fields: [] },
    { id: 'internet', name: 'Internet users', cat: 'external', parents: ['root'], icon: 'globe', desc: 'Public clients.', fields: [] },
    { id: 'onprem', name: 'On-premises network', cat: 'external', parents: ['root'], icon: 'server', desc: 'Your datacentre, reached with Direct Connect or VPN.', fields: [] },
    { id: 'cicd', name: 'CI/CD pipeline', cat: 'external', parents: ['root'], icon: 'pipeline', desc: 'CodePipeline / GitHub Actions deploying into the account.', fields: [] },
  ],
  templates: [
    {
      id: 'three-tier',
      name: 'Three-tier web app',
      desc: 'CloudFront + ALB in front of EC2 in two AZs, RDS Multi-AZ and an S3 bucket.',
      nodes: [
        { key: 'a', type: 'account', x: 40, y: 40, name: 'Contoso' },
        { key: 'v', type: 'vpc', parent: 'a', x: 80, y: 100, name: 'vpc-prod' },
        { key: 'cd', type: 'cloudfront', parent: 'a', x: 420, y: 120, name: 'cdn-web' },
        { key: 'lb', type: 'alb', parent: 'v', x: 420, y: 210, name: 'alb-web' },
        { key: 'e1', type: 'ec2', parent: 'v', x: 150, y: 300, name: 'web-1' },
        { key: 'e2', type: 'ec2', parent: 'v', x: 330, y: 300, name: 'web-2' },
        { key: 'db', type: 'rds', parent: 'v', x: 150, y: 420, name: 'db-prod' },
        { key: 's3', type: 's3', parent: 'a', x: 620, y: 420, name: 'assets-bucket' },
      ],
      links: [['cd', 'lb'], ['lb', 'e1'], ['lb', 'e2'], ['e1', 'db'], ['e2', 'db']],
    },
    {
      id: 'serverless',
      name: 'Serverless API',
      desc: 'API Gateway → Lambda → DynamoDB, with SQS for async work and CloudWatch alarms.',
      nodes: [
        { key: 'a', type: 'account', x: 40, y: 40, name: 'Contoso' },
        { key: 'api', type: 'api-gateway', parent: 'a', x: 120, y: 150, name: 'api-public' },
        { key: 'fn', type: 'lambda', parent: 'a', x: 380, y: 150, name: 'fn-orders' },
        { key: 'db', type: 'dynamodb', parent: 'a', x: 620, y: 150, name: 'orders-table' },
        { key: 'q', type: 'sqs', parent: 'a', x: 380, y: 300, name: 'orders-queue' },
        { key: 'cw', type: 'cloudwatch', parent: 'a', x: 620, y: 300, name: 'alarms' },
      ],
      links: [['api', 'fn'], ['fn', 'db'], ['fn', 'q'], ['fn', 'cw']],
    },
  ],
  checks: [
    (s) => (s.nodes.some((n) => n.type === 'account') ? null : { level: 'error', title: 'No AWS account yet', detail: 'Every AWS design starts with an account. Add one, or start from a template.' }),
    (s) => (s.nodes.some((n) => n.type === 'vpc') ? null : { level: 'warn', title: 'No VPC', detail: 'Most workloads belong in a VPC with private subnets. Add one to continue.' }),
    (s) =>
      s.nodes.some((n) => n.type === 'ec2' || n.type === 'rds') && !s.nodes.some((n) => n.type === 'security-group')
        ? { level: 'warn', title: 'No security groups', detail: 'EC2 instances and RDS databases should sit behind a security group.' }
        : null,
    (s) =>
      s.nodes.some((n) => n.type === 'rds') && s.nodes.filter((n) => n.type === 'subnet').length < 2
        ? { level: 'warn', title: 'RDS wants two subnets', detail: 'Multi-AZ needs a subnet group spanning at least two availability zones.' }
        : null,
    (s) =>
      s.nodes.some((n) => ['bedrock', 'sagemaker'].includes(n.type)) && !s.nodes.some((n) => n.type === 'cloudwatch')
        ? { level: 'warn', title: 'AI workload without monitoring', detail: 'Add CloudWatch metrics and alarms for latency, errors and spend.' }
        : null,
    (s) =>
      s.nodes.some((n) => n.type === 's3') && !s.nodes.some((n) => n.type === 'kms')
        ? { level: 'warn', title: 'Encrypt your buckets', detail: 'Add a KMS key if you need customer-managed encryption and audit.' }
        : null,
    (s) => {
      const loose = s.nodes.filter((n) => !['account', 'ou', 'internet', 'onprem', 'cicd'].includes(n.type) && !n.parentId);
      return loose.length ? { level: 'warn', title: `${loose.length} resource(s) outside a VPC or account`, detail: 'Attach resources to a container so the design reads clearly.', items: loose.map((n) => n.name) } : null;
    },
  ],
};

export const platforms = { azure, aws };

export function catalogFor(platform) {
  return platforms[platform] || azure;
}

export function resourceDef(platform, type) {
  return catalogFor(platform).resources.find((r) => r.id === type) || null;
}

export function categoryFor(platform, id) {
  return catalogFor(platform).categories.find((c) => c.id === id) || { id, label: id, color: 'slate' };
}
