import React, { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000/api/consumo';

interface Registro {
  id: number;
  nome: string;
  peso: number;
  consumoIdeal: number;
  classificacao: string;
  criadoEm: string;
}

function App() {
  const [page, setPage] = useState<'menu' | 'cadastrar' | 'listar' | 'listarporstatus' | 'alterar'>('menu');
  const [registros, setRegistros] = useState<Registro[]>([]);
  const [registroEdit, setRegistroEdit] = useState<Registro | null>(null);
  const [formData, setFormData] = useState({ nome: '', peso: '' });
  const [classificacaoFiltro, setClassificacaoFiltro] = useState('');

  const cadastrar = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/cadastrar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: formData.nome, peso: Number(formData.peso) })
      });
      if (response.ok) {
        alert('Cadastrado com sucesso!');
        setFormData({ nome: '', peso: '' });
      }
    } catch (error) {
      alert('Erro ao cadastrar');
    }
  };

  const listar = async () => {
    try {
      const response = await fetch(`${API_URL}/listar`);
      const data = await response.json();
      setRegistros(data);
    } catch (error) {
      alert('Erro ao listar');
    }
  };

  const listarPorStatus = async () => {
    try {
      const response = await fetch(`${API_URL}/listarporstatus/${classificacaoFiltro}`);
      const data = await response.json();
      setRegistros(data);
    } catch (error) {
      alert('Erro ao filtrar');
    }
  };

  const alterar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registroEdit) return;
    
    try {
      const response = await fetch(`${API_URL}/alterar/${registroEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: registroEdit.nome, peso: Number(formData.peso) })
      });
      if (response.ok) {
        alert('Alterado com sucesso!');
        setPage('menu');
        setRegistroEdit(null);
      }
    } catch (error) {
      alert('Erro ao alterar');
    }
  };

  useEffect(() => {
    if (page === 'listar') {
      listar();
    }
  }, [page]);

  const renderMenu = () => (
    <div style={{ padding: '20px' }}>
      <h1>Sistema de Controle de Consumo de Água</h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px' }}>
        <button onClick={() => setPage('cadastrar')} style={buttonStyle}>Cadastrar Consumo</button>
        <button onClick={() => setPage('listar')} style={buttonStyle}>Listar Consumos</button>
        <button onClick={() => setPage('listarporstatus')} style={buttonStyle}>Listar por Status</button>
      </div>
    </div>
  );

  const renderCadastrar = () => (
    <div style={{ padding: '20px' }}>
      <h2>Cadastrar Consumo de Água</h2>
      <form onSubmit={cadastrar} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px' }}>
        <input
          type="text"
          placeholder="Nome"
          value={formData.nome}
          onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
          required
          style={inputStyle}
        />
        <input
          type="number"
          placeholder="Peso (kg)"
          value={formData.peso}
          onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
          required
          style={inputStyle}
        />
        <button type="submit" style={buttonStyle}>Enviar</button>
        <button type="button" onClick={() => setPage('menu')} style={buttonStyle}>Voltar</button>
      </form>
    </div>
  );

  const renderListar = () => (
    <div style={{ padding: '20px' }}>
      <h2>Lista de Consumos</h2>
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th style={thStyle}>ID</th>
            <th style={thStyle}>Nome</th>
            <th style={thStyle}>Peso (kg)</th>
            <th style={thStyle}>Consumo Ideal (ml)</th>
            <th style={thStyle}>Classificação</th>
            <th style={thStyle}>Data</th>
            <th style={thStyle}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {registros.map((reg) => (
            <tr key={reg.id}>
              <td style={tdStyle}>{reg.id}</td>
              <td style={tdStyle}>{reg.nome}</td>
              <td style={tdStyle}>{reg.peso}</td>
              <td style={tdStyle}>{reg.consumoIdeal}</td>
              <td style={tdStyle}>{reg.classificacao}</td>
              <td style={tdStyle}>{new Date(reg.criadoEm).toLocaleString()}</td>
              <td style={tdStyle}>
                <button onClick={() => {
                  setRegistroEdit(reg);
                  setFormData({ nome: reg.nome, peso: String(reg.peso) });
                  setPage('alterar');
                }} style={buttonStyle}>Alterar</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => setPage('menu')} style={{ ...buttonStyle, marginTop: '20px' }}>Voltar</button>
    </div>
  );

  const renderListarPorStatus = () => (
    <div style={{ padding: '20px' }}>
      <h2>Listar por Status</h2>
      <div style={{ marginBottom: '20px' }}>
        <input
          type="text"
          placeholder="Digite a classificação (Baixo, Adequado, Alto, Muito Alto)"
          value={classificacaoFiltro}
          onChange={(e) => setClassificacaoFiltro(e.target.value)}
          style={inputStyle}
        />
        <button onClick={listarPorStatus} style={{ ...buttonStyle, marginLeft: '10px' }}>Buscar</button>
      </div>
      
      <table style={{ borderCollapse: 'collapse', width: '100%' }}>
        <thead>
          <tr>
            <th style={thStyle}>ID</th>
            <th style={thStyle}>Nome</th>
            <th style={thStyle}>Peso (kg)</th>
            <th style={thStyle}>Consumo Ideal (ml)</th>
            <th style={thStyle}>Classificação</th>
            <th style={thStyle}>Data</th>
          </tr>
        </thead>
        <tbody>
          {registros.map((reg) => (
            <tr key={reg.id}>
              <td style={tdStyle}>{reg.id}</td>
              <td style={tdStyle}>{reg.nome}</td>
              <td style={tdStyle}>{reg.peso}</td>
              <td style={tdStyle}>{reg.consumoIdeal}</td>
              <td style={tdStyle}>{reg.classificacao}</td>
              <td style={tdStyle}>{new Date(reg.criadoEm).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <button onClick={() => setPage('menu')} style={{ ...buttonStyle, marginTop: '20px' }}>Voltar</button>
    </div>
  );

  const renderAlterar = () => (
    <div style={{ padding: '20px' }}>
      <h2>Alterar Consumo de Água</h2>
      <form onSubmit={alterar} style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxWidth: '300px' }}>
        <div>
          <label>ID: {registroEdit?.id}</label>
        </div>
        <div>
          <label>Nome: {registroEdit?.nome}</label>
        </div>
        <input
          type="number"
          placeholder="Novo Peso (kg)"
          value={formData.peso}
          onChange={(e) => setFormData({ ...formData, peso: e.target.value })}
          required
          style={inputStyle}
        />
        <button type="submit" style={buttonStyle}>Salvar</button>
        <button type="button" onClick={() => setPage('menu')} style={buttonStyle}>Voltar</button>
      </form>
    </div>
  );

  return (
    <div>
      {page === 'menu' && renderMenu()}
      {page === 'cadastrar' && renderCadastrar()}
      {page === 'listar' && renderListar()}
      {page === 'listarporstatus' && renderListarPorStatus()}
      {page === 'alterar' && renderAlterar()}
    </div>
  );
}

const buttonStyle: React.CSSProperties = {
  padding: '10px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer'
};

const inputStyle: React.CSSProperties = {
  padding: '8px',
  border: '1px solid #ccc',
  borderRadius: '4px'
};

const thStyle: React.CSSProperties = {
  border: '1px solid #ddd',
  padding: '8px',
  backgroundColor: '#f2f2f2',
  textAlign: 'left'
};

const tdStyle: React.CSSProperties = {
  border: '1px solid #ddd',
  padding: '8px'
};

export default App;