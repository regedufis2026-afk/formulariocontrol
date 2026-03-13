import { initializeApp } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-app.js";
import { getFirestore, collection, onSnapshot, doc, deleteDoc, updateDoc } from "https://www.gstatic.com/firebasejs/12.10.0/firebase-firestore.js";

const firebaseConfig = {
    apiKey: "AIzaSyCa6p4Lfvp5e3HDq6ilFTbrOlME6umdIMY",
    authDomain: "fomulariogn.firebaseapp.com",
    databaseURL: "https://fomulariogn-default-rtdb.firebaseio.com",
    projectId: "fomulariogn",
    storageBucket: "fomulariogn.firebasestorage.app",
    messagingSenderId: "429192447604",
    appId: "1:429192447604:web:94a1c0ec42d7e91d58b321"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let globalData = [];
let currentFicha = null;

// --- LOGIN ---
document.getElementById('btnLogin').onclick = () => {
    const u = document.getElementById('user').value;
    const p = document.getElementById('pass').value;
    if((u === "32559315" && p === "Emi25") || (u === "admin" && p === "admin123")) {
        document.getElementById('login-section').style.display = 'none';
        document.getElementById('dashboard-section').style.display = 'block';
        initRealtimeUpdates();
    } else { alert("Credenciales incorrectas"); }
};

function initRealtimeUpdates() {
    onSnapshot(collection(db, "registros_fisicos"), (snapshot) => {
        globalData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        renderTable(globalData);
        updateStats(globalData);
    });
}

function renderTable(data) {
    const tbody = document.getElementById('main-table-body');
    tbody.innerHTML = '';
    data.forEach(d => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${d.jerarquia || ''}</td><td>${d.nombre || ''}</td><td>${d.mi || ''}</td><td>${d.ce || ''}</td>
            <td>${d.fecha_nac || ''}</td><td>${d.lugar_nac || ''}</td><td>${d.estado_civil || ''}</td>
            <td>${d.unidad || ''}</td><td>${d.tel_part || ''}</td><td>${d.tel_alt || ''}</td>
            <td>${d.calle || ''}</td><td>${d.numero || ''}</td><td>${d.detalles_domicilio || '-'}</td>
            <td>${d.localidad || ''}</td><td>${d.departamento || ''}</td><td>${d.provincia || ''}</td>
            <td>${d.email_part || ''}</td><td>${d.email_inst || ''}</td>
            <td>
                <div style="display: flex; gap: 8px;">
                    <button class="btn-row view" data-id="${d.id}" title="Ver"><i class="fas fa-eye"></i></button>
                    <button class="btn-row edit" data-id="${d.id}" title="Editar" style="background:#f9a825;"><i class="fas fa-pen"></i></button>
                    <button class="btn-row del" data-id="${d.id}" title="Eliminar"><i class="fas fa-trash"></i></button>
                </div>
            </td>
        `;
        tbody.appendChild(tr);
    });
    tbody.querySelectorAll('.view').forEach(btn => btn.onclick = () => verFicha(btn.dataset.id));
    tbody.querySelectorAll('.edit').forEach(btn => btn.onclick = () => abrirEditor(btn.dataset.id));
    tbody.querySelectorAll('.del').forEach(btn => btn.onclick = () => deleteRecord(btn.dataset.id));
}

// --- EDITOR COMPLETO CON LOGO ---
function abrirEditor(id) {
    const d = globalData.find(x => x.id === id);
    currentFicha = d;
    
    const cuerpo = document.getElementById('ficha-cuerpo');
    cuerpo.innerHTML = `
        <style>
            .modal-header-logo { display: flex; justify-content: center; margin-bottom: 15px; }
            .logo-redondo { width: 80px; height: 80px; border-radius: 50%; object-fit: cover; border: 3px solid #1b5e20; background: #eee; }
            .edit-form-container { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; padding: 5px; max-height: 50vh; overflow-y: auto; }
            .input-box-edit { display: flex; flex-direction: column; margin-bottom: 8px; }
            .input-box-edit label { font-size: 0.7rem; font-weight: 700; color: #1b5e20; text-transform: uppercase; margin-bottom: 2px; }
            .input-box-edit input { padding: 8px; border: 1px solid #ccc; border-radius: 6px; font-size: 0.85rem; }
            .btn-save-edit { background: #2e7d32; color: white; border: none; padding: 12px; border-radius: 8px; cursor: pointer; font-weight: 600; width: 100%; margin-top: 15px; }
        </style>

        <div class="modal-header-logo">
            <img src="TU_URL_DE_LOGO_AQUI" alt="Logo" class="logo-redondo">
        </div>

        <div class="edit-form-container">
            <div class="input-box-edit"><label>Jerarquía</label><input type="text" id="ed-jer" value="${d.jerarquia || ''}"></div>
            <div class="input-box-edit"><label>Nombre Completo</label><input type="text" id="ed-nom" value="${d.nombre || ''}"></div>
            <div class="input-box-edit"><label>DNI / MI</label><input type="text" id="ed-mi" value="${d.mi || ''}"></div>
            <div class="input-box-edit"><label>Legajo / CE</label><input type="text" id="ed-ce" value="${d.ce || ''}"></div>
            <div class="input-box-edit"><label>Fecha Nac.</label><input type="text" id="ed-fnac" value="${d.fecha_nac || ''}"></div>
            <div class="input-box-edit"><label>Lugar Nac.</label><input type="text" id="ed-lnac" value="${d.lugar_nac || ''}"></div>
            <div class="input-box-edit"><label>Estado Civil</label><input type="text" id="ed-eciv" value="${d.estado_civil || ''}"></div>
            <div class="input-box-edit"><label>Unidad</label><input type="text" id="ed-uni" value="${d.unidad || ''}"></div>
            <div class="input-box-edit"><label>Tel. Part.</label><input type="text" id="ed-tp" value="${d.tel_part || ''}"></div>
            <div class="input-box-edit"><label>Tel. Alt.</label><input type="text" id="ed-ta" value="${d.tel_alt || ''}"></div>
            <div class="input-box-edit"><label>Calle</label><input type="text" id="ed-cal" value="${d.calle || ''}"></div>
            <div class="input-box-edit"><label>Número</label><input type="text" id="ed-nro" value="${d.numero || ''}"></div>
            <div class="input-box-edit"><label>Piso/Dpto</label><input type="text" id="ed-det" value="${d.detalles_domicilio || ''}"></div>
            <div class="input-box-edit"><label>Localidad</label><input type="text" id="ed-loc" value="${d.localidad || ''}"></div>
            <div class="input-box-edit"><label>Departamento</label><input type="text" id="ed-dep" value="${d.departamento || ''}"></div>
            <div class="input-box-edit"><label>Provincia</label><input type="text" id="ed-pro" value="${d.provincia || ''}"></div>
            <div class="input-box-edit"><label>Email Part.</label><input type="text" id="ed-ep" value="${d.email_part || ''}"></div>
            <div class="input-box-edit"><label>Email Inst.</label><input type="text" id="ed-ei" value="${d.email_inst || ''}"></div>
        </div>
        <button class="btn-save-edit" id="btnGuardarCambios"><i class="fas fa-save"></i> GUARDAR CAMBIOS</button>
    `;

    document.getElementById('fichaModal').style.display = 'flex';

    document.getElementById('btnGuardarCambios').onclick = async () => {
        const docRef = doc(db, "registros_fisicos", id);
        const up = {
            jerarquia: document.getElementById('ed-jer').value,
            nombre: document.getElementById('ed-nom').value,
            mi: document.getElementById('ed-mi').value,
            ce: document.getElementById('ed-ce').value,
            fecha_nac: document.getElementById('ed-fnac').value,
            lugar_nac: document.getElementById('ed-lnac').value,
            estado_civil: document.getElementById('ed-eciv').value,
            unidad: document.getElementById('ed-uni').value,
            tel_part: document.getElementById('ed-tp').value,
            tel_alt: document.getElementById('ed-ta').value,
            calle: document.getElementById('ed-cal').value,
            numero: document.getElementById('ed-nro').value,
            detalles_domicilio: document.getElementById('ed-det').value,
            localidad: document.getElementById('ed-loc').value,
            departamento: document.getElementById('ed-dep').value,
            provincia: document.getElementById('ed-pro').value,
            email_part: document.getElementById('ed-ep').value,
            email_inst: document.getElementById('ed-ei').value
        };
        try {
            await updateDoc(docRef, up);
            alert("✅ Registro actualizado con éxito");
            document.getElementById('fichaModal').style.display = 'none';
        } catch (e) { alert("❌ Error al guardar"); }
    };
}

// --- WHATSAPP CON TODOS LOS DATOS ---
document.getElementById('btnCompartirFichaWS').onclick = () => {
    const d = currentFicha;
    if(!d) return;
    let msg = `*--- FICHA INDIVIDUAL GNA ---*%0A`;
    msg += `*Jerarquía:* ${d.jerarquia || '-'}%0A*Nombre:* ${d.nombre || '-'}%0A*DNI:* ${d.mi || '-'}%0A*Legajo:* ${d.ce || '-'}%0A*Fec. Nac:* ${d.fecha_nac || '-'}%0A*Lugar Nac:* ${d.lugar_nac || '-'}%0A*Estado Civil:* ${d.estado_civil || '-'}%0A*Unidad:* ${d.unidad || '-'}%0A*Tel. Part:* ${d.tel_part || '-'}%0A*Tel. Alt:* ${d.tel_alt || '-'}%0A*Domicilio:* ${d.calle || ''} ${d.numero || ''} (${d.detalles_domicilio || '-'})%0A*Localidad:* ${d.localidad || '-'}%0A*Provincia:* ${d.provincia || '-'}%0A*Email Part:* ${d.email_part || '-'}%0A*Email Inst:* ${d.email_inst || '-'}`;
    window.open(`https://wa.me/?text=${msg}`, '_blank');
};

// --- GRÁFICO CON PORCENTAJES ---
function renderPieChart() {
    const svgCont = document.getElementById('bar-chart-svg');
    const legendCont = document.getElementById('chart-legend');
    if (globalData.length === 0) return;

    const counts = {};
    globalData.forEach(d => {
        const p = (d.provincia || "S/E").toUpperCase().trim();
        counts[p] = (counts[p] || 0) + 1;
    });

    const total = globalData.length;
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    const colors = ['#2e7d32', '#1565c0', '#f9a825', '#c62828', '#6a1b9a', '#ef6c00', '#00838f'];

    let svgHtml = `<svg viewBox="0 0 100 100" style="width:100%; height:300px; transform: rotate(-90deg);">`;
    legendCont.innerHTML = '';
    let cumulativePercent = 0;

    sorted.forEach(([prov, count], i) => {
        const percent = count / total;
        const color = colors[i % colors.length];
        const midAngle = (cumulativePercent + percent / 2) * 2 * Math.PI;
        
        const startX = Math.cos(2 * Math.PI * cumulativePercent);
        const startY = Math.sin(2 * Math.PI * cumulativePercent);
        cumulativePercent += percent;
        const endX = Math.cos(2 * Math.PI * cumulativePercent);
        const endY = Math.sin(2 * Math.PI * cumulativePercent);

        const pathData = [`M 50 50`, `L ${50 + startX * 40} ${50 + startY * 40}`, `A 40 40 0 ${percent > 0.5 ? 1 : 0} 1 ${50 + endX * 40} ${50 + endY * 40}`, `Z`].join(' ');
        svgHtml += `<path d="${pathData}" fill="${color}" stroke="#fff" stroke-width="0.5"></path>`;

        const labelX = 50 + Math.cos(midAngle) * 25;
        const labelY = 50 + Math.sin(midAngle) * 25;
        if (percent > 0.05) {
            svgHtml += `<text x="${labelX}" y="${labelY}" fill="white" font-size="4" font-weight="bold" text-anchor="middle" dominant-baseline="middle" transform="rotate(90, ${labelX}, ${labelY})">${(percent * 100).toFixed(0)}%</text>`;
        }
        legendCont.innerHTML += `<div class="legend-item"><span class="dot" style="background:${color}"></span><span class="text"><strong>${prov}</strong>: ${count} (${(percent*100).toFixed(1)}%)</span></div>`;
    });
    svgHtml += `</svg>`;
    svgCont.innerHTML = svgHtml;
}

// --- VISTA DE FICHA COMPLETA CON LOGO ---
function verFicha(id) {
    const d = globalData.find(x => x.id === id);
    currentFicha = d;
    document.getElementById('ficha-cuerpo').innerHTML = `
        <div style="text-align:center; margin-bottom:15px;">
            <img src="/logo.jpeg" alt="Logo" style="width:80px; height:80px; border-radius:50%; border:3px solid #1b5e20;">
        </div>
        <div class="ficha-grid">
            <p><strong>JERARQUÍA:</strong> ${d.jerarquia || '-'}</p>
            <p><strong>NOMBRE:</strong> ${d.nombre || '-'}</p>
            <p><strong>DNI:</strong> ${d.mi || '-'}</p>
            <p><strong>LEGAJO:</strong> ${d.ce || '-'}</p>
            <p><strong>FEC. NAC:</strong> ${d.fecha_nac || '-'}</p>
            <p><strong>UNIDAD:</strong> ${d.unidad || '-'}</p>
            <p><strong>TELÉFONO:</strong> ${d.tel_part || '-'}</p>
            <p><strong>LOCALIDAD:</strong> ${d.localidad || '-'}</p>
            <p class="full-width"><strong>DOMICILIO:</strong> ${d.calle || ''} ${d.numero || ''}, ${d.provincia || ''}</p>
            <p class="full-width"><strong>EMAIL INST:</strong> ${d.email_inst || '-'}</p>
        </div>
    `;
    document.getElementById('fichaModal').style.display = 'flex';
}

document.getElementById('liveSearch').oninput = (e) => {
    const term = e.target.value.toLowerCase().trim();
    const filtered = globalData.filter(d => (d.nombre || "").toLowerCase().includes(term) || (d.mi || "").toString().includes(term) || (d.unidad || "").toLowerCase().includes(term));
    renderTable(filtered);
};

async function deleteRecord(id) {
    if(confirm("¿Eliminar registro?")) await deleteDoc(doc(db, "registros_fisicos", id));
}

document.getElementById('btnDescargarFichaPDF').onclick = () => {
    const { jsPDF } = window.jspdf;
    const docPDF = new jsPDF();
    docPDF.text("FICHA INDIVIDUAL - GNA", 14, 15);
    docPDF.autoTable({ startY: 25, body: Object.entries(currentFicha).filter(([k]) => k !== 'id').map(([k, v]) => [k.toUpperCase(), v]) });
    docPDF.save(`Ficha_${currentFicha.mi}.pdf`);
};

// --- EXPORTACIÓN PDF ESTADÍSTICAS ---
document.getElementById('btnExportStatsPDF').onclick = () => {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    const counts = {};
    globalData.forEach(d => {
        const p = (d.provincia || "S/E").toUpperCase().trim();
        counts[p] = (counts[p] || 0) + 1;
    });
    const total = globalData.length;
    const bodyData = Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([prov, count]) => [prov, count, ((count / total) * 100).toFixed(1) + "%"]);
    doc.setFontSize(18);
    doc.setTextColor(27, 94, 32);
    doc.text("DISTRIBUCIÓN POR PROVINCIA", 14, 20);
    doc.autoTable({ startY: 35, head: [['Provincia', 'Cantidad', 'Porcentaje']], body: bodyData, headStyles: { fillStyle: [27, 94, 32] }, theme: 'grid' });
    doc.save("Estadisticas_Provincia_EDF.pdf");
};

document.getElementById('btnStatsProvincias').onclick = () => { renderPieChart(); document.getElementById('statsProvinciaModal').style.display = 'flex'; };
document.getElementById('btnCerrarStatsProv').onclick = () => { document.getElementById('statsProvinciaModal').style.display = 'none'; };
document.getElementById('btnCerrarModal').onclick = () => document.getElementById('fichaModal').style.display = 'none';
document.getElementById('btnExcel').onclick = () => { const ws = XLSX.utils.json_to_sheet(globalData); const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, "Registros"); XLSX.writeFile(wb, "Reporte_EDF.xlsx"); };
document.getElementById('fabToggle').onclick = () => { const list = document.getElementById('fab-list'); const isVisible = list.classList.toggle('active'); document.getElementById('fabToggle').innerHTML = isVisible ? '<i class="fas fa-times"></i>' : '<i class="fas fa-bars"></i>'; };
document.getElementById('btnLogout').onclick = () => location.reload();

function updateStats(data) {
    const grid = document.getElementById('statsGrid');
    const counts = { "Total": data.length };
    data.forEach(x => { if(x.jerarquia) counts[x.jerarquia] = (counts[x.jerarquia] || 0) + 1; });
    grid.innerHTML = `<div class="stat-card total"><h4>Total</h4><div class="count">${counts.Total}</div></div>`;
    Object.keys(counts).forEach(k => { if(k !== "Total") grid.innerHTML += `<div class="stat-card"><h4>${k}</h4><div class="count">${counts[k]}</div></div>`; });
}