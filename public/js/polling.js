async function refreshDashboard() {
  try {
    const response = await fetch('/api/leads/updates');
    if (!response.ok) return;
    const data = await response.json();
    document.getElementById('totalLeads').textContent = data.totalLeads;
    document.getElementById('pendingLeads').textContent = data.pendingLeads;
    document.getElementById('todayAppointments').textContent = data.todayAppointments;
    const tbody = document.getElementById('leadsTableBody');
    if (!tbody) return;
    tbody.innerHTML = data.leads
      .map((lead) => {
        return `
          <tr>
            <td>${lead.name}</td>
            <td>${lead.phone}</td>
            <td>${lead.income || '-'}</td>
            <td>${lead.region || '-'}</td>
            <td>${lead.status}</td>
            <td>${new Date(lead.created_at).toLocaleString('pt-BR')}</td>
            <td class="d-flex gap-1">
              <form action="/leads/${lead.id}/send-whatsapp" method="post" class="m-0">
                <button type="submit" class="btn btn-sm btn-success">Enviar WhatsApp</button>
              </form>
              <form action="/leads/${lead.id}/status" method="post" class="m-0">
                <input type="hidden" name="status" value="Fechado" />
                <button type="submit" class="btn btn-sm btn-outline-secondary">Fechar</button>
              </form>
            </td>
          </tr>`;
      })
      .join('');
  } catch (error) {
    console.error('Falha ao atualizar dados:', error);
  }
}

window.addEventListener('DOMContentLoaded', () => {
  if (document.getElementById('leadsTableBody')) {
    refreshDashboard();
    setInterval(refreshDashboard, 30000);
  }
});
