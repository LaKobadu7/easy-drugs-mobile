// src/services/medicamentService.ts
// Service médicaments MEBIANG-HUB

import apiClient from './client';
import { ENDPOINTS } from '@/src/constants/api';
import { Medicament, RechercheRequest, RechercheResult } from '@/src/types';

const MedicamentService = {

  // ── Recherche principale ───────────────────────────────────────
  async rechercher(data: RechercheRequest): Promise<RechercheResult[]> {
    const response = await apiClient.post<RechercheResult[]>(
      ENDPOINTS.SEARCH_MEDICAMENT, data
    );
    return response.data;
  },

  // ── Autocomplétion ─────────────────────────────────────────────
  async autocompleter(terme: string): Promise<Medicament[]> {
    const response = await apiClient.get<Medicament[]>(
      ENDPOINTS.AUTOCOMPLETE, { params: { terme } }
    );
    return response.data;
  },

  // ── Liste complète ─────────────────────────────────────────────
  async listerTous(): Promise<Medicament[]> {
    const response = await apiClient.get<Medicament[]>(ENDPOINTS.MEDICAMENTS);
    return response.data;
  },

  // ── Disponibles uniquement ─────────────────────────────────────
  async listerDisponibles(): Promise<Medicament[]> {
    const response = await apiClient.get<Medicament[]>(
      `${ENDPOINTS.MEDICAMENTS}/disponibles`
    );
    return response.data;
  },

  // ── Par forme galénique ────────────────────────────────────────
  async parForme(forme: string): Promise<Medicament[]> {
    const response = await apiClient.get<Medicament[]>(
      `${ENDPOINTS.MEDICAMENTS}/forme/${forme}`
    );
    return response.data;
  },

  // ── Détail par ID ──────────────────────────────────────────────
  async findById(id: number): Promise<Medicament> {
    const response = await apiClient.get<Medicament>(
      ENDPOINTS.MEDICAMENT_BY_ID(id)
    );
    return response.data;
  },
};

export default MedicamentService;
