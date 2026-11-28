import { API_URL } from "./api";
import { useEffect, useState } from "react";

export default function useFetch<T>({ url }: { url: string }) {
    const [dados, setDados] = useState<T | null>(null);
    const [erro, setErro] = useState('');

    useEffect(() => {
        fetch(`${API_URL}/${url}`, { headers: tokenHeaders() })
            .then(async resposta => {
                // Sessão expirada/inválida ou sem permissão: volta para o login
                if (resposta.status === 401 || resposta.status === 403) {
                    localStorage.removeItem('token');
                    window.location.assign('/login');
                    return;
                }
                // Qualquer outro erro HTTP não pode virar "dados" (quebraria .map e deixaria a tela em branco)
                if (!resposta.ok) {
                    setErro(`Erro ${resposta.status} ao carregar ${url}`);
                    return;
                }
                setDados(await resposta.json());
            })
            .catch(erro => setErro(String(erro)))
    }, [url])

    return { dados, erro }
}

// Rotas protegidas do back exigem o JWT salvo no login
function tokenHeaders(): HeadersInit {
    const token = localStorage.getItem('token');
    return token ? { Authorization: `Bearer ${token}` } : {};
}
