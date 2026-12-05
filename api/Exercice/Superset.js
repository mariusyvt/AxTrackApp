import ApiManager from "../ApiManager";

// export const getSupersets = async (supersetId, exerciceId) => {
//   try {
//     const response = await ApiManager.get(
//       `/seances/${supersetId}/exercices/${exerciceId}`
//     );
//     return response.data;
//   } catch (error) {
//     if (
//       error.response?.data?.message?.includes("Supersets ne sont pas activés")
//     ) {
//       return [];
//     }
//     console.error(
//       "Erreur lors de la récupération des supersets:",
//       error.response?.data || error.message
//     );
//     throw error;
//   }
// };

export const deleteSuperset = async (exerciceId, supersetId) => {
  console.log("Tentative de suppression:", {
    exerciceId,
    supersetId,
  });
  try {
    const response = await ApiManager.delete(
      `/exercice/${exerciceId}/superset/${supersetId}`
    );
    return response.data;
  } catch (error) {
    console.error(
      "Erreur lors de la suppression:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const addSerieSuperset = async (exerciceId, data) => {
  try {
    const response = await ApiManager.post(
      `/exercice/${exerciceId}/superset`,
      data
    );
    return response.data;
  } catch (error) {
    console.error(
      "Erreur lors de l'ajout du superset:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const getSupersets = async (exerciceId) => {
  try {
    const response = await ApiManager.get(`/exercice/${exerciceId}/supersets`);
    return response.data;
  } catch (error) {
    console.error(
      "Erreur lors de la récupération des supersets:",
      error.response?.data || error.message
    );
    throw error;
  }
};

export const updateSuperset = async (exerciceId, supersetId, data) => {
  try {
    const response = await ApiManager.patch(
      `/exercice/${exerciceId}/supersets/${supersetId}`,
      data
    );
    return response.data;
  } catch (error) {
    console.error(
      "Erreur lors de la mise à jour du superset:",
      error.response?.data || error.message
    );
    throw error;
  }
};
