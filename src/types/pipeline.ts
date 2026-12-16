export interface DataPipeline {
    id: string;
    name: string;
    companyName: string;
    initials: string;
    protocol: 'Stripe Managed' | 'Signed Webhook' | 'GraphQL Real-Time' | 'OAuth 2.0 Ingestion';
    connectorId: string;
    transportMode: string;
    syncRate: string;
    latency: string;
    lastPayloadSynced: string;
    status: 'Healthy' | 'Syncing' | 'Degraded';
    verificationScheme: string;
    keyFingerprint: string;
    lastKeyRotated: string;
}
