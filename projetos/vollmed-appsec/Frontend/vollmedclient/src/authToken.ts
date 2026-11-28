// Lê o payload do JWT (apenas para decidir a navegação; quem valida de verdade é o back)
export interface InfoToken { role: string, expirado: boolean }

export function lerToken(token: string | null): InfoToken | null {
    if (!token) return null;
    try {
        const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
        return { role: payload.role, expirado: typeof payload.exp === 'number' && payload.exp * 1000 < Date.now() };
    } catch {
        return null;
    }
}
