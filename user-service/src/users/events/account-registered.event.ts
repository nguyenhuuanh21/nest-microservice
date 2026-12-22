export const ACCOUNT_REGISTERED_EVENT = 'auth.account-registered.v1';
export interface AccountRegisteredEvent {
    eventId: string;
    eventName: typeof ACCOUNT_REGISTERED_EVENT;
    occurredAt: string;
    data: {
        accountId: number;
        email: string;
        fullName: string;
    }
}