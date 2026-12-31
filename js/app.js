const { createApp, ref, reactive, computed, watch, onMounted } = Vue;
        const STORAGE_KEY = "cv_dinamico_vue_v4";

        const templates = [
            { id: "classic", label: "Clásico", subtitle: "Principal" },
            { id: "executive", label: "Ejecutivo", subtitle: "Sidebar" },
            { id: "minimal", label: "Minimal", subtitle: "Editorial" },
            { id: "modern", label: "Moderno", subtitle: "Banner + Grid" }
        ];

        const colorPresets = [
            { name: "Azul", primary: "#07396b", surface: "#d5dee6", text: "#464a4e", accent: "#0284c7" },
            { name: "Bosque", primary: "#14532d", surface: "#dcfce7", text: "#374151", accent: "#15803d" },
            { name: "Borgoña", primary: "#7f1d1d", surface: "#fee2e2", text: "#44403c", accent: "#b91c1c" },
            { name: "Pizarra", primary: "#1e293b", surface: "#e2e8f0", text: "#334155", accent: "#0f766e" }
        ];

        const themeFields = [
            { key: "primary", label: "Principal" },
            { key: "surface", label: "Fondo suave" },
            { key: "text", label: "Texto" },
            { key: "accent", label: "Acento" }
        ];

        const contactFields = [
            { key: "email", label: "Correo", icon: "fa-solid fa-envelope", type: "email" },
            { key: "phone", label: "Teléfono", icon: "fa-solid fa-phone" },
            { key: "location", label: "Ubicación", icon: "fa-solid fa-location-dot" },
            { key: "linkedin", label: "LinkedIn", icon: "fa-brands fa-linkedin", placeholder: "linkedin.com/in/..." },
            { key: "portfolio", label: "Portafolio", icon: "fa-solid fa-globe", placeholder: "https://..." }
        ];

        const skillSections = [
            { key: "technologies", title: "Tecnologías", singular: "Tecnología", nameLabel: "Nombre", placeholder: "Ej. Vue 3, PHP, SQL", prefix: "tech", icon: "fa-solid fa-code", badgeIcon: "fa-solid fa-bolt", hasDetails: true, levels: ["Básico", "Intermedio", "Avanzado"] },
            { key: "software", title: "Software", singular: "Software", nameLabel: "Programa", placeholder: "Ej. Excel, SIGA", prefix: "soft", icon: "fa-solid fa-laptop-code", badgeIcon: "fa-solid fa-gear", hasDetails: false, levels: ["Básico", "Intermedio", "Avanzado"] },
            { key: "languages", title: "Idiomas", singular: "Idioma", nameLabel: "Idioma", placeholder: "Ej. Español, Inglés", prefix: "lang", icon: "fa-solid fa-language", badgeIcon: "fa-solid fa-comment-dots", hasDetails: false, levels: ["Nativo", "Básico", "Intermedio", "Avanzado"] }
        ];

        const sectionIcons = {
            profile: "fa-solid fa-user",
            education: "fa-solid fa-graduation-cap",
            experience: "fa-solid fa-briefcase",
            certifications: "fa-solid fa-certificate"
        };

        const mmToPx = (mm) => (mm * 96) / 25.4;
        const esc = (v) => String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

        function defaultState() {
            return {
                template: "classic",
                theme: { ...colorPresets[0] },
                cv: {
                    names: "Joe",
                    surnames: "Doe Smith",
                    role: "FULL STACK DEVELOPER",
                    email: "joe.doe@example.com",
                    phone: "+51 987 654 321",
                    location: "Lima, Perú",
                    linkedin: "linkedin.com/in/joe-doe",
                    portfolio: "https://joedoe.dev",
                    photo: "",
                    profile: "Desarrollador Full Stack con experiencia en el diseño, desarrollo e implementación de aplicaciones web. Especializado en JavaScript, Vue.js, React, Node.js y bases de datos SQL. Capacidad para desarrollar soluciones escalables, optimizar procesos y trabajar en equipos multidisciplinarios, aplicando buenas prácticas de programación y metodologías ágiles."
                },                                           
                education: [],
                experiences: [],
                certifications: [],
                technologies: [],
                software: [ ],
                languages: []
            };
        }

        function normalizeState(raw) {
            const base = defaultState();
            if (!raw || typeof raw !== "object") return base;
            const validIds = new Set(templates.map((t) => t.id));
            return {
                template: validIds.has(raw.template) ? raw.template : base.template,
                theme: { ...base.theme, ...(raw.theme || {}) },
                cv: { ...base.cv, ...(raw.cv || {}) },
                education: Array.isArray(raw.education) ? raw.education : base.education,
                experiences: Array.isArray(raw.experiences) ? raw.experiences : base.experiences,
                certifications: Array.isArray(raw.certifications) ? raw.certifications : base.certifications,
                technologies: Array.isArray(raw.technologies) ? raw.technologies : base.technologies,
                software: Array.isArray(raw.software) ? raw.software : base.software,
                languages: Array.isArray(raw.languages) ? raw.languages : base.languages
            };
        }

        createApp({
            setup() {
                const saved = (() => {
                    try {
                        return JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
                    } catch {
                        return null;
                    }
                })();

                const state = reactive(normalizeState(saved));
                const showForm = ref(true);
                const activeTab = ref("personal");
                const openCards = reactive({});
                const fileInputRef = ref(null);
                const measureRef = ref(null);
                const pages = ref([]);
                const isMeasuring = ref(false);                
                const lastSavedAt = ref("");
                const hasUnsavedChanges = ref(false);
                const isInitialMount = ref(true);

                const tabs = computed(() => [
                    { id: "personal", label: "Personal" },
                    { id: "theme", label: "Diseño" },
                    { id: "experience", label: `Exp. (${state.experiences.length})` },
                    { id: "education", label: `Estudios (${state.education.length})` },
                    { id: "skills", label: "Skills" }
                ]);

                const hasSkills = computed(() =>
                    state.technologies.length || state.software.length || state.languages.length
                );

                const fullHeightPx = mmToPx(297);
                const measureWidthPx = computed(() => {
                    if (state.template === "executive") return mmToPx(210 * 0.66);
                    if (state.template === "minimal" || state.template === "modern") return mmToPx(210 - 20);
                    return mmToPx(210 - 28);
                });

                const toggleCard = (id) => {
                    openCards[id] = openCards[id] === false ? true : false;
                };

                const applyPreset = (preset) => Object.assign(state.theme, preset);

                function buildBlocks() {
                    const blocks = [];
                    if (state.cv.profile?.trim()) {
                        blocks.push({ kind: "section", id: "sec-profile", sectionKey: "profile", title: "Perfil" });
                        blocks.push({ kind: "profile", id: "profile-body", sectionKey: "profile", text: state.cv.profile.trim() });
                    }
                    if (state.education.length) {
                        blocks.push({ kind: "section", id: "sec-edu", sectionKey: "education", title: "Educación" });
                        state.education.forEach((data) => blocks.push({ kind: "education", id: data.id, sectionKey: "education", data }));
                    }
                    if (state.experiences.length) {
                        blocks.push({ kind: "section", id: "sec-exp", sectionKey: "experience", title: "Experiencia Laboral" });
                        state.experiences.forEach((data) => blocks.push({ kind: "experience", id: data.id, sectionKey: "experience", data }));
                    }
                    if (state.certifications.length) {
                        blocks.push({ kind: "section", id: "sec-cert", sectionKey: "certifications", title: "Certificaciones y Cursos" });
                        state.certifications.forEach((data) => blocks.push({ kind: "certification", id: data.id, sectionKey: "certifications", data }));
                    }
                    return blocks;
                }

                function getPageCapacity(pageIndex) {
                    const caps = {
                        classic: [196, 68, 0, Math.round(mmToPx(16))],
                        executive: [120, 56, 0, Math.round(mmToPx(16))],
                        minimal: [165, 64, Math.round(mmToPx(24)), Math.round(mmToPx(24))],
                        modern: [175, 58, Math.round(mmToPx(24)), Math.round(mmToPx(24))]
                    };
                    const [h0, hN, f0, fN] = caps[state.template] || caps.classic;
                    const headerPx = pageIndex === 0 ? h0 : hN;
                    const footerPx = pageIndex === 0 ? f0 : fN;
                    return Math.max(120, fullHeightPx - headerPx - footerPx - 8);
                }

                function renderBlockHtmlForMeasure(block) {
                    if (block.kind === "section") return `<h2 class="section-title font-anton">${esc(block.title)}</h2>`;
                    if (block.kind === "profile") return `<div class="cv-item font-cambria text-sm whitespace-pre-line">${esc(block.text)}</div>`;
                    if (block.kind === "certification") {
                        return `<div class="cv-item cv-timeline-item font-cambria"><div class="flex justify-between gap-2"><span class="font-semibold">${esc(block.data.title)}</span><span class="text-xs">${esc(block.data.date)}</span></div><div class="text-xs">${esc(block.data.issuer)}${block.data.hours ? ` · ${esc(block.data.hours)}` : ""}</div></div>`;
                    }
                    const d = block.data;
                    return `<div class="cv-item cv-timeline-item font-cambria"><div class="text-xs font-medium">${esc(d.period)}</div><div class="font-semibold">${esc(d.degree || d.role)}</div><div class="flex justify-between text-xs mb-1"><span>${esc(d.institution || d.entity)}</span><span>${esc(d.location)}</span></div>${d.description ? `<div class="text-sm whitespace-pre-line">${esc(d.description)}</div>` : ""}</div>`;
                }

                function measureBlockHeight(block, el, pageIndex) {
                    const sidebar = state.template === "classic" && pageIndex === 0 ? `<div class="w-[40%] shrink-0"></div>` : "";
                    const pad = state.template === "classic" ? "px-14" : "px-6";
                    el.innerHTML = `<div class="flex gap-4 ${pad}"><div class="flex-1 min-w-0">${renderBlockHtmlForMeasure(block)}</div>${sidebar}</div>`;
                    const node = el.firstElementChild;
                    const cs = getComputedStyle(node);
                    return node.getBoundingClientRect().height + (parseFloat(cs.marginTop) || 0) + (parseFloat(cs.marginBottom) || 0);
                }

                async function runPagination() {
                    const el = measureRef.value;
                    if (!el) return;
                    isMeasuring.value = true;
                    if (document.fonts?.ready) await document.fonts.ready;

                    const result = [];
                    let page = { index: 0, blocks: [] };
                    let used = 0;
                    let activeSection = null;

                    const pushPage = () => {
                        if (page.blocks.length) result.push(page);
                        page = { index: result.length, blocks: [] };
                        used = 0;
                    };

                    const queue = buildBlocks();
                    while (queue.length) {
                        const block = queue.shift();
                        const remaining = getPageCapacity(page.index) - used;
                        const h = measureBlockHeight(block, el, page.index);

                        if (block.kind === "section") {
                            activeSection = { title: block.title, sectionKey: block.sectionKey };
                            if (h + 56 > remaining && page.blocks.length) {
                                pushPage();
                                queue.unshift(block);
                                continue;
                            }
                            page.blocks.push(block);
                            used += h;
                            continue;
                        }

                        if (h > remaining && page.blocks.length) {
                            pushPage();
                            queue.unshift(block);
                            if (activeSection) {
                                queue.unshift({
                                    kind: "section",
                                    id: `cont-${activeSection.sectionKey}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
                                    sectionKey: activeSection.sectionKey,
                                    title: activeSection.title,
                                    isContinuation: true
                                });
                            }
                            continue;
                        }
                        page.blocks.push(block);
                        used += h;
                    }
                    if (page.blocks.length) result.push(page);
                    pages.value = result;
                    isMeasuring.value = false;
                }

                let saveTimer = null;
                let layoutTimer = null;

                watch(state, () => {
                    clearTimeout(saveTimer);
                    saveTimer = setTimeout(() => {
                        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { }
                    }, 220);
                }, { deep: true });

                watch(
                    () => [
                        state.template,
                        state.cv.photo,
                        state.cv.profile,
                        state.cv.names,
                        state.cv.surnames,
                        state.cv.role,
                        state.education,
                        state.experiences,
                        state.certifications
                    ],
                    () => {
                        clearTimeout(layoutTimer);
                        layoutTimer = setTimeout(runPagination, 180);
                    },
                    { deep: true }
                );

                function onPhotoUpload(e) {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => { state.cv.photo = String(reader.result || ""); };
                    reader.readAsDataURL(file);
                    e.target.value = "";
                }

                const addEducation = () => state.education.push({ id: `edu-${Date.now()}`, period: "", degree: "", institution: "", location: "", description: "" });
                const addExperience = () => {
                    const id = `exp-${Date.now()}`;
                    state.experiences.push({ id, period: "", role: "", entity: "", location: "", description: "" });
                    openCards[id] = true;
                };
                const addCertification = () => state.certifications.push({ id: `cert-${Date.now()}`, title: "", issuer: "", date: "", hours: "" });
                const addSimpleItem = (arr, prefix) => arr.push({ id: `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`, name: "", details: "", level: "" });
                const removeItem = (arr, idx) => arr.splice(idx, 1);
                const moveItem = (arr, idx, delta) => {
                    const target = idx + delta;
                    if (target < 0 || target >= arr.length) return;
                    const [item] = arr.splice(idx, 1);
                    arr.splice(target, 0, item);
                };

                function resetDemo() {
                    Object.assign(state, defaultState());
                    localStorage.removeItem(STORAGE_KEY);
                    runPagination();
                }

                function saveNow() {
                    clearTimeout(saveTimer);
                    try {
                        localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
                        hasUnsavedChanges.value = false;
                        lastSavedAt.value = new Date().toLocaleTimeString("es-PE", {
                            hour: "2-digit",
                            minute: "2-digit",
                            second: "2-digit"
                        });
                        console.log(localStorage.getItem(STORAGE_KEY))
                    } catch (e) {
                        alert("No se pudo guardar en localStorage (posible falta de espacio)." + e.toString());
                    }
                }

                function exportJson() {
                    const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "cv-datos.json";
                    a.click();
                    URL.revokeObjectURL(url);
                }

                const triggerImport = () => fileInputRef.value?.click();

                function importJson(e) {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                        try {
                            Object.assign(state, normalizeState(JSON.parse(String(reader.result || "{}"))));
                            runPagination();
                        } catch {
                            alert("Archivo JSON inválido.");
                        }
                    };
                    reader.readAsText(file);
                    e.target.value = "";
                }

                async function printNow() {
                    if (document.fonts?.ready) await document.fonts.ready;
                    window.print();
                }

                onMounted(runPagination);

                return {
                    state,
                    templates,
                    colorPresets,
                    themeFields,
                    contactFields,
                    skillSections,
                    sectionIcons,
                    tabs,
                    hasSkills,
                    showForm,
                    activeTab,
                    openCards,
                    fileInputRef,
                    measureRef,
                    measureWidthPx,
                    pages,
                    isMeasuring,
                    toggleCard,
                    applyPreset,
                    runPagination,
                    onPhotoUpload,
                    addEducation,
                    addExperience,
                    addCertification,
                    addSimpleItem,
                    removeItem,
                    moveItem,
                    resetDemo,
                    saveNow,
                    exportJson,
                    triggerImport,
                    importJson,
                    printNow
                };
            }
        }).mount("#app");
