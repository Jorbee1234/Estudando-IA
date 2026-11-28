import { API_URL } from "./api";
import { useState } from 'react';

export default function usePost() {
    const [erro, setErro] = useState('');
    const [sucesso, setSucesso] = useState(false);
    const [resposta, setResposta] = useState('');

    async function cadastrarDados<T>({url, dados, token} : 
        {url: string, dados: T, token?: string}): Promise<string | null> { // null = sucesso, texto = mensagem de erro
            
            const headers: HeadersInit = {
                'Content-Type': 'application/json'
            }
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            try {
            const resposta = await fetch(`${API_URL}/${url}`, {
                method: 'POST',
                headers,
                body: JSON.stringify(dados)
            })
            
           
         const respostaConvertida = await resposta.json();
         if (!resposta.ok) {
             const mensagem = respostaConvertida.message ?? "Não foi possível enviar os dados";
             setErro(mensagem);
             return mensagem;
         }

         // só login/refresh devolvem token; demais POSTs (cadastros) não devem mexer nele
         const token = respostaConvertida.accessToken ?? respostaConvertida.token;
         if (token) {
             setResposta(token);
             localStorage.setItem("token", token);
         }

            setSucesso(true);
            return null;
        } catch (erro) {
        setErro("Não foi possível enviar os dados");
        return "Não foi possível enviar os dados";
    }
}

return {cadastrarDados, sucesso, erro, resposta}
}
