import React, { useEffect, useState, useMemo, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Alert,
} from "react-native";
import { icons } from "./../assets/icons/icons";
import { useTheme } from "../context/ThemeContext";
import { useRoute } from "@react-navigation/native";
import { format } from "date-fns";
import { useChronometre } from "../context/ChronometreContext";
import HeaderCarousel from "../components/Carrousel";
import * as Haptics from "expo-haptics";
import { updateExercice } from "../api/Exercice/Exercice";
import debounce from "lodash/debounce";
import {
  deleteExerciceSerie,
  addExerciceSerie,
} from "../api/Exercice/ExerciceSerie";
import {
  deleteDegressif,
  addSerieDegressif,
  updateDegressif,
  getDegressifs,
} from "../api/Exercice/Degressif";
import {
  deleteSuperset,
  addSerieSuperset,
  getSupersets,
  updateSuperset,
} from "../api/Exercice/Superset";

import { GestureHandlerRootView } from "react-native-gesture-handler";
import Swipeable from "react-native-gesture-handler/Swipeable";

const ExerciceDetail = () => {
  const theme = useTheme();
  const { colors, fonts } = theme;
  const route = useRoute();

  const { exercice, degressifs, supersets } = route.params || {};
  const [formattedDate, setFormattedDate] = useState(null);
  const { timer } = useChronometre();

  const [series, setSeries] = useState([]);
  const [checkedSets, setCheckedSets] = useState([]);
  const [isUpdating, setIsUpdating] = useState(false);
  const [degressifsInputValues, setDegressifsInputValues] = useState({});
  const [localDegressifs, setLocalDegressifs] = useState(degressifs || []);
  const [localSupersets, setLocalSupersets] = useState(supersets || []);

  useEffect(() => {
    if (degressifs) {
      setLocalDegressifs(degressifs);
    }
  }, [degressifs]);

  useEffect(() => {
    if (supersets) {
      setLocalSupersets(supersets);
    }
  }, [supersets]);

  useEffect(() => {
    const fetchSupersets = async () => {
      // Utilisez exercice.exercice_id au lieu de exerciceId
      if (exercice && exercice.exercice_id) {
        try {
          const fetchedSupersets = await getSupersets(exercice.exercice_id);
          console.log("Supersets récupérés:", fetchedSupersets);

          // Trier les supersets par numéro de série
          const sortedSupersets = fetchedSupersets.sort(
            (a, b) => a.superset_sets - b.superset_sets
          );

          setLocalSupersets(sortedSupersets);
        } catch (error) {
          console.error("Erreur lors du chargement des supersets:", error);
          Alert.alert("Erreur", "Impossible de charger les supersets");
        }
      }
    };

    fetchSupersets();
  }, [exercice]);

  const debouncedUpdate = useMemo(
    () =>
      debounce(async (updatedData) => {
        try {
          setIsUpdating(true);

          const formattedDegressifs = updatedData.degressifs
            ? updatedData.degressifs.map((degressif, index) => ({
                series_degressif: index + 1,
                poids_degressif: degressif.poids_degressif || "0",
                repetitions_degressif: degressif.repetitions_degressif || "0",
              }))
            : [];

          const formattedSupersets = updatedData.supersets
            ? updatedData.supersets.map((superset) => ({
                superset_id: superset.superset_id,
                superset_nom: superset.superset_nom,
                superset_poids: superset.superset_poids,
                superset_reps: superset.superset_reps,
                superset_sets: superset.superset_sets,
              }))
            : [];

          const dataToUpdate = {
            ...updatedData,
            degressifs: formattedDegressifs,
            supersets: formattedSupersets,
          };

          console.log("Données envoyées à l'API:", dataToUpdate);
          await updateExercice(
            exercice.seance_id,
            exercice.exercice_id,
            dataToUpdate
          );
        } catch (error) {
          console.error("Erreur lors de la mise à jour:", error);
        } finally {
          setIsUpdating(false);
        }
      }, 300),
    [exercice]
  );

  useEffect(() => {
    console.log("Exercice reçu:", exercice, degressifs);
    console.log("Supersets:", route.params?.supersets);
    if (exercice?.date_ajout) {
      const formatted = format(
        new Date(exercice.date_ajout),
        "dd/MM/yyyy 'à' HH:mm",
        { timeZone: "UTC" }
      );
      setFormattedDate(formatted);
    }

    if (exercice?.ExerciceSeries) {
      setSeries(exercice.ExerciceSeries);
      setCheckedSets(Array(exercice.ExerciceSeries.length).fill(false));
    }
  }, [exercice]);

  const toggleCheckbox = (index) => {
    const newCheckedSets = [...checkedSets];
    newCheckedSets[index] = !newCheckedSets[index];
    setCheckedSets(newCheckedSets);

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const formatPoids = (poids) => {
    if (!poids) return "";
    const displayValue = String(poids).replace(".", ",");
    return displayValue.replace(/,0+$/, "");
  };

  const handlePoidsChange = (index, value) => {
    if (value.replace(/[.,]/g, "").length > 5) return;

    const sanitizedValue = value.replace(/[^0-9.,]/g, "");
    const dbValue = sanitizedValue.replace(",", ".");

    const updatedSeries = [...series];
    updatedSeries[index] = { ...updatedSeries[index], poids: dbValue || 0 };
    setSeries(updatedSeries);

    const updatedData = {
      exercice_id: exercice.exercice_id,
      seance_id: exercice.seance_id,
      nom_exercice: exercice.nom_exercice,
      degressif_active: exercice.degressif_active,
      ExerciceSeries: updatedSeries.map((serie) => ({
        serie_id: serie.serie_id,
        exercice_id: serie.exercice_id,
        numero_serie: serie.numero_serie,
        poids: serie.poids,
        repetitions: serie.repetitions,
      })),
      degressifs: localDegressifs,
    };

    debouncedUpdate(updatedData);
  };

  // const handleDegressifPoidsChange = (index, value) => {
  //   console.log("Valeur saisie:", value);

  //   if (value.replace(/[.,]/g, "").length > 5) return;

  //   const sanitizedValue = value.replace(/[^0-9.,]/g, "");
  //   const dbValue = sanitizedValue.replace(",", ".");
  //   console.log("Valeur formatée:", dbValue);

  //   const updatedDegressifs = [...localDegressifs];
  //   updatedDegressifs[index] = {
  //     ...updatedDegressifs[index],
  //     poids_degressif: dbValue || 0,
  //     series_degressif: index + 1,
  //   };
  //   setLocalDegressifs(updatedDegressifs);

  //   console.log("État local mis à jour:", updatedDegressifs);

  //   const updatedData = {
  //     exercice_id: exercice.exercice_id,
  //     seance_id: exercice.seance_id,
  //     nom_exercice: exercice.nom_exercice,
  //     degressif_active: exercice.degressif_active,
  //     ExerciceSeries: series,
  //     degressifs: updatedDegressifs.map((d, i) => ({
  //       degressif_id: d.degressif_id,
  //       poids_degressif: d.poids_degressif,
  //       repetitions_degressif: d.repetitions_degressif,
  //       series_degressif: i + 1,
  //     })),
  //   };

  //   debouncedUpdate(updatedData);
  // };
  const handleDegressifPoidsChange = (index, value) => {
    const sanitizedValue = value.replace(/[^0-9.,]/g, "");
    const dbValue = sanitizedValue.replace(",", ".");

    const updatedDegressifs = [...localDegressifs];
    updatedDegressifs[index] = {
      ...updatedDegressifs[index],
      poids_degressif: dbValue || "0",
    };

    setLocalDegressifs(updatedDegressifs);

    // Mise à jour d'un dégressif spécifique
    updateDegressif(
      exercice.exercice_id,
      updatedDegressifs[index].degressif_id,
      {
        poids_degressif: dbValue || "0",
        repetitions_degressif: updatedDegressifs[index].repetitions_degressif,
      }
    )
      .then(() => {
        console.log("Dégressif mis à jour avec succès");
      })
      .catch((error) => {
        console.error("Erreur de mise à jour du dégressif", error);
        // Optionnel : Restaurer l'état précédent
        setLocalDegressifs(previousDegressifs);
      });
  };

  const handleDegressifRepsChange = (index, value) => {
    if (value.length > 5) return;

    // Stocker l'état précédent
    const previousDegressifs = [...localDegressifs];

    const updatedDegressifs = [...localDegressifs];
    updatedDegressifs[index] = {
      ...updatedDegressifs[index],
      repetitions_degressif: parseInt(value) || 0,
    };

    setLocalDegressifs(updatedDegressifs);

    // Mise à jour d'un dégressif spécifique
    updateDegressif(
      exercice.exercice_id,
      updatedDegressifs[index].degressif_id,
      {
        poids_degressif: updatedDegressifs[index].poids_degressif,
        repetitions_degressif: parseInt(value) || 0,
      }
    )
      .then(() => {
        console.log("Répétitions du dégressif mises à jour avec succès");
      })
      .catch((error) => {
        console.error(
          "Erreur de mise à jour des répétitions du dégressif",
          error
        );
        // Restaurer l'état précédent
        setLocalDegressifs(previousDegressifs);

        // Optionnel : afficher une alerte à l'utilisateur
        Alert.alert(
          "Erreur",
          "Impossible de mettre à jour les répétitions. Veuillez réessayer."
        );
      });
  };

  // const handleSupersetPoidsChange = (supersetId, value) => {
  //   const sanitizedValue = value.replace(/[^0-9.,]/g, "");
  //   const dbValue = sanitizedValue.replace(",", ".");

  //   const updatedSupersets = localSupersets.map((superset) =>
  //     superset.superset_id === supersetId
  //       ? { ...superset, superset_poids: dbValue || 0 }
  //       : superset
  //   );

  //   setLocalSupersets(updatedSupersets);

  //   console.log("Superset mis à jour:", updatedSupersets);

  //   const updatedData = {
  //     exercice_id: exercice.exercice_id,
  //     seance_id: exercice.seance_id,
  //     supersets: updatedSupersets,
  //   };

  //   console.log("Données envoyées à l'API pour superset:", updatedData);

  //   debouncedUpdate(updatedData);
  // };

  // const handleSupersetRepsChange = (supersetId, value) => {
  //   const updatedSupersets = localSupersets.map((superset) =>
  //     superset.superset_id === supersetId
  //       ? { ...superset, superset_reps: parseInt(value) || 0 }
  //       : superset
  //   );

  //   setLocalSupersets(updatedSupersets);

  //   const updatedData = {
  //     exercice_id: exercice.exercice_id,
  //     seance_id: exercice.seance_id,
  //     supersets: updatedSupersets,
  //   };

  //   debouncedUpdate(updatedData);
  // };

  const getTextColor = (index) => {
    const firstUncheckedIndex = checkedSets.findIndex((checked) => !checked);
    if (index < firstUncheckedIndex) {
      return colors.primary;
    } else if (index === firstUncheckedIndex) {
      return colors.primary;
    } else {
      return colors.placeholder;
    }
  };
  const handleSupersetPoidsChange = (supersetId, value) => {
    const sanitizedValue = value.replace(/[^0-9.,]/g, "");
    const dbValue = sanitizedValue.replace(",", ".");

    const updatedSupersets = localSupersets.map((superset) =>
      superset.superset_id === supersetId
        ? { ...superset, superset_poids: dbValue || "" }
        : superset
    );

    setLocalSupersets(updatedSupersets);

    // Mise à jour d'un superset spécifique
    updateSuperset(exercice.exercice_id, supersetId, {
      superset_poids: dbValue || "0",
      superset_reps: updatedSupersets.find((s) => s.superset_id === supersetId)
        .superset_reps,
    })
      .then(() => {
        console.log("Superset mis à jour avec succès");
      })
      .catch((error) => {
        console.error("Erreur de mise à jour du superset", error);
        // Restaurer l'état précédent
        setLocalSupersets(previousSupersets);
      });
  };

  const handleSupersetRepsChange = (supersetId, value) => {
    const sanitizedValue = value.replace(/[^0-9]/g, "");

    const updatedSupersets = localSupersets.map((superset) =>
      superset.superset_id === supersetId
        ? { ...superset, superset_reps: sanitizedValue || "" }
        : superset
    );

    setLocalSupersets(updatedSupersets);

    // Mise à jour d'un superset spécifique
    updateSuperset(exercice.exercice_id, supersetId, {
      superset_poids: updatedSupersets.find((s) => s.superset_id === supersetId)
        .superset_poids,
      superset_reps: sanitizedValue || "0",
    })
      .then(() => {
        console.log("Répétitions du superset mises à jour avec succès");
      })
      .catch((error) => {
        console.error(
          "Erreur de mise à jour des répétitions du superset",
          error
        );
        // Restaurer l'état précédent
        setLocalSupersets(previousSupersets);
      });
  };

  const getUnitColor = (index) => {
    const firstUncheckedIndex = checkedSets.findIndex((checked) => !checked);
    if (index <= firstUncheckedIndex) {
      return colors.secondary;
    } else {
      return colors.placeholder;
    }
  };
  const handleDeleteSet = async (serieId) => {
    if (series.length <= 1) {
      Alert.alert(
        "Action impossible",
        "Vous devez garder au moins une série dans l'exercice"
      );
      return;
    }
    try {
      const index = series.findIndex((serie) => serie.serie_id === serieId);
      const currentSerie = series.find((serie) => serie.serie_id === serieId);

      // Gestion des degressifs et supersets existants
      const hasDegressif = localDegressifs && localDegressifs[index];
      const relatedSupersets = localSupersets.filter(
        (superset) => superset.superset_sets === currentSerie.numero_serie
      );

      // Supprimer les degressifs si présents
      if (hasDegressif) {
        await deleteDegressif(
          exercice.exercice_id,
          localDegressifs[index].degressif_id
        );
        const updatedDegressifs = localDegressifs.filter((_, i) => i !== index);
        setLocalDegressifs(updatedDegressifs);
      }

      // Supprimer les supersets si présents
      if (relatedSupersets.length > 0) {
        for (const superset of relatedSupersets) {
          await deleteSuperset(exercice.exercice_id, superset.superset_id);
        }
        const updatedSupersets = localSupersets.map((superset) => {
          if (superset.superset_sets > currentSerie.numero_serie) {
            return { ...superset, superset_sets: superset.superset_sets - 1 };
          }
          return superset;
        });
        setLocalSupersets(updatedSupersets);
      }

      // Supprimer la série
      await deleteExerciceSerie(exercice.exercice_id, serieId);

      // Mettre à jour les séries avec la nouvelle numérotation
      const updatedSeries = series
        .filter((serie) => serie.serie_id !== serieId)
        .map((serie, idx) => ({
          ...serie,
          numero_serie: idx + 1,
        }));

      setSeries(updatedSeries);

      // Mettre à jour les cases cochées
      setCheckedSets((prevCheckedSets) => {
        const newCheckedSets = [...prevCheckedSets];
        newCheckedSets.splice(index, 1);
        return newCheckedSets;
      });

      // Mettre à jour l'exercice avec les nouvelles séries renumérotées
      const updatedData = {
        exercice_id: exercice.exercice_id,
        seance_id: exercice.seance_id,
        ExerciceSeries: updatedSeries,
        degressifs: localDegressifs,
        supersets: localSupersets,
      };

      await debouncedUpdate(updatedData);
    } catch (error) {
      console.error("Erreur lors de la suppression:", error);
    }
  };

  // const handleAddSet = async () => {
  //   try {
  //     Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

  //     // Copier la dernière série s'il y en a
  //     const lastSerie = series[series.length - 1];

  //     // Appeler l'API pour ajouter une série
  //     const newSerie = await addExerciceSerie(exercice.exercice_id);

  //     // S'assurer que toutes les propriétés nécessaires sont présentes
  //     const formattedNewSerie = {
  //       serie_id: newSerie.serie_id,
  //       exercice_id: parseInt(exercice.exercice_id),
  //       numero_serie: series.length + 1,
  //       poids: lastSerie ? lastSerie.poids : "0",
  //       repetitions: lastSerie ? lastSerie.repetitions : 0,
  //       date_ajout: new Date().toISOString(),
  //     };

  //     // Mettre à jour l'état local
  //     const updatedSeries = [...series, formattedNewSerie];
  //     setSeries(updatedSeries);
  //     setCheckedSets([...checkedSets, false]);

  //     // Mettre à jour l'exercice
  //     const updatedData = {
  //       exercice_id: exercice.exercice_id,
  //       seance_id: exercice.seance_id,
  //       nom_exercice: exercice.nom_exercice,
  //       ExerciceSeries: updatedSeries.map((serie) => ({
  //         serie_id: parseInt(serie.serie_id),
  //         exercice_id: parseInt(serie.exercice_id),
  //         numero_serie: parseInt(serie.numero_serie),
  //         poids: serie.poids,
  //         repetitions: parseInt(serie.repetitions),
  //         date_ajout: serie.date_ajout,
  //       })),
  //       degressifs: localDegressifs,
  //       supersets: localSupersets,
  //     };

  //     await debouncedUpdate(updatedData);
  //   } catch (error) {
  //     console.error("Erreur lors de l'ajout de la série:", error);
  //     Alert.alert("Erreur", "Impossible d'ajouter une nouvelle série");
  //   }
  // };
  const handleAddSet = async () => {
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

      // Ajouter la série
      const newSerie = await addExerciceSerie(exercice.exercice_id);
      console.log("Nouvelle série ajoutée:", newSerie);

      // Créer la nouvelle série formatée
      const formattedNewSerie = {
        ...newSerie,
        poids: newSerie.poids.toString(),
        repetitions: newSerie.repetitions,
      };

      // Mise à jour des séries immédiatement
      const updatedSeries = [...series, formattedNewSerie];
      setSeries(updatedSeries);
      setCheckedSets([...checkedSets, false]);

      // Gestion des dégressifs
      if (exercice.degressif_active) {
        const newDegressif = await addSerieDegressif(
          exercice.exercice_id,
          newSerie.numero_serie
        );
        console.log("Nouveau dégressif ajouté:", newDegressif);

        // Formater le nouveau dégressif
        const formattedDegressif = {
          ...newDegressif,
          poids_degressif: newDegressif.poids_degressif.toString(),
          repetitions_degressif: newDegressif.repetitions_degressif,
        };

        // Mise à jour des dégressifs immédiatement
        const updatedDegressifs = [...localDegressifs, formattedDegressif];
        setLocalDegressifs(updatedDegressifs);
      }

      // Gestion des supersets
      if (localSupersets && localSupersets.length > 0) {
        const lastSupersets = localSupersets.filter(
          (s) => s.superset_sets === series.length
        );

        const newSupersets = [];
        for (const superset of lastSupersets) {
          const newSuperset = await addSerieSuperset(exercice.exercice_id, {
            superset_nom: superset.superset_nom,
            superset_sets: newSerie.numero_serie,
            superset_poids: superset.superset_poids || 0,
            superset_reps: superset.superset_reps || 0,
          });

          // Formater le nouveau superset
          const formattedSuperset = {
            ...newSuperset,
            superset_poids: newSuperset.superset_poids.toString(),
          };
          newSupersets.push(formattedSuperset);
        }

        // Mise à jour des supersets immédiatement
        if (newSupersets.length > 0) {
          const updatedSupersets = [...localSupersets, ...newSupersets];
          setLocalSupersets(updatedSupersets);
        }
      }

      // Mettre à jour l'exercice avec toutes les données mises à jour
      const updatedData = {
        exercice_id: exercice.exercice_id,
        seance_id: exercice.seance_id,
        nom_exercice: exercice.nom_exercice,
        degressif_active: exercice.degressif_active,
        ExerciceSeries: updatedSeries,
        degressifs: localDegressifs,
        supersets: localSupersets,
      };

      await debouncedUpdate(updatedData);
    } catch (error) {
      console.error("Erreur lors de l'ajout de la série:", error);
      Alert.alert("Erreur", "Impossible d'ajouter une nouvelle série");
    }
  };

  useEffect(() => {
    const fetchDegressifs = async () => {
      if (exercice?.degressif_active) {
        try {
          const fetchedDegressifs = await getDegressifs(exercice.exercice_id);
          console.log("Dégressifs récupérés:", fetchedDegressifs);

          // Trier les dégressifs par numéro de série
          const sortedDegressifs = fetchedDegressifs.sort(
            (a, b) => a.series_degressif - b.series_degressif
          );

          setLocalDegressifs(sortedDegressifs);
        } catch (error) {
          console.error("Erreur lors du chargement des dégressifs:", error);
          Alert.alert("Erreur", "Impossible de charger les dégressifs");
        }
      }
    };

    fetchDegressifs();
  }, [exercice]);
  const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    headerTitle: {
      color: colors.background,
      fontFamily: fonts.bold,
      fontSize: 50,
    },
    exerciceTitle: {
      color: colors.secondary,
      fontSize: 22,
      fontFamily: fonts.medium,
      marginVertical: 20,
      marginLeft: 20,
    },
    exerciceContainer: {
      alignContent: "center",
      justifyContent: "center",
      alignItems: "center",
    },
    setLabel: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.secondBackground,
      borderRadius: 5,
      height: 54,
      width: 80,
      borderWidth: 2,
      borderColor: colors.secondBackground,
    },
    setLabelActive: { borderColor: colors.primary },
    setNumber: {
      fontFamily: fonts.bold,
      fontSize: 30,
      textAlign: "center",
      minWidth: 30,
    },
    setUnit: {
      fontFamily: fonts.medium,
      fontSize: 18,
    },
    inputContainer: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.secondBackground,
      borderRadius: 5,
      padding: 10,
      height: 54,
      width: 80,
      borderWidth: 2,
      borderColor: colors.secondBackground,
    },
    inputContainerDegressif: {
      flexDirection: "row",
      alignItems: "center",
      backgroundColor: colors.secondBackground,
      borderRadius: 5,
      padding: 10,
      height: 54,
      width: 80,
      borderWidth: 2,
      borderColor: colors.secondBackground,
    },
    inputContainerActive: { borderColor: colors.primary },
    inputContainerMargin: { marginBottom: 20 },
    input: { fontFamily: fonts.bold, fontSize: 30, padding: 0 },
    unit: { fontFamily: fonts.medium, fontSize: 18, marginLeft: 5 },
    checkbox: {
      width: 25,
      height: 25,
      borderWidth: 2,
      borderColor: colors.placeholder,
      borderRadius: 5,
      justifyContent: "center",
      alignItems: "center",
      backgroundColor: colors.secondBackground,
      alignSelf: "center",
    },
    checkedCheckbox: { borderColor: colors.primary },
    checkboxContainer: { height: "100%", justifyContent: "center" },
    setLabelContainer: { alignSelf: "flex-start" },
    exerciceDetailsValue: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 20,
      marginBottom: 20,
    },
    supersetLabel: { fontFamily: fonts.medium, fontSize: 16, marginBottom: 5 },
    inputContainerWithSuperset: { marginBottom: 10 },
    // deleteButton: {
    //   backgroundColor: "red",
    //   justifyContent: "center",
    //   alignItems: "center",
    //   width: "100%",
    //   height: "100%",
    //   borderRadius: 5,
    // },
    deleteButtonText: {
      color: colors.text,
      fontFamily: fonts.bold,
      fontSize: 18,
    },

    slidebtn: {
      width: 100, // Largeur fixe du bouton de suppression
      height: "100%", // Prend toute la hauteur disponible
    },
    deleteButton: {
      flex: 1, // Prend tout l'espace disponible
      backgroundColor: "red",
      justifyContent: "center",
      alignItems: "center",
      borderRadius: 5,
      marginBottom: 20,
      marginLeft: "10%",
    },
    deleteButtonText: {
      color: colors.text,
      fontFamily: fonts.bold,
      fontSize: 18,
    },
    buttonContainer: {
      marginTop: 20,
      backgroundColor: colors.primary,
      height: 52,
      width: 52,
      borderRadius: 7,
      justifyContent: "center",
      alignItems: "center",
    },
    icon: {
      color: colors.background,
    },
  });

  const renderStandardExercise = (
    serie,
    index,
    isActive,
    textColor,
    unitColor
  ) => {
    return (
      <>
        {/* Poids principal */}
        <View style={styles.test}>
          <View
            style={[
              styles.inputContainer,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={formatPoids(serie.poids)}
              maxLength={7}
              onChangeText={(value) => handlePoidsChange(index, value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>kg</Text>
          </View>
        </View>

        {/* Répétitions principales */}
        <View style={styles.test}>
          <View
            style={[
              styles.inputContainer,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={String(serie.repetitions)}
              onChangeText={(value) => handleRepetitionsChange(index, value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>reps</Text>
          </View>
        </View>
      </>
    );
  };

  // Rendu des dégressifs
  const renderDegressifExercise = (
    serie,
    index,
    isActive,
    textColor,
    unitColor
  ) => {
    return (
      <>
        {/* Poids principal et dégressif */}
        <View style={styles.test}>
          <View
            style={[
              styles.inputContainer,
              styles.inputContainerMargin,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={formatPoids(serie.poids)}
              maxLength={7}
              onChangeText={(value) => handlePoidsChange(index, value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>kg</Text>
          </View>

          <View
            style={[
              styles.inputContainerDegressif,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={formatPoids(localDegressifs[index]?.poids_degressif)}
              maxLength={7}
              onChangeText={(value) => handleDegressifPoidsChange(index, value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>kg</Text>
          </View>
        </View>

        {/* Répétitions principales et dégressives */}
        <View style={styles.test}>
          <View
            style={[
              styles.inputContainer,
              styles.inputContainerMargin,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={String(serie.repetitions)}
              onChangeText={(value) => handleRepetitionsChange(index, value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>reps</Text>
          </View>

          <View
            style={[
              styles.inputContainerDegressif,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={String(
                localDegressifs[index]?.repetitions_degressif || ""
              )}
              onChangeText={(value) => handleDegressifRepsChange(index, value)}
              maxLength={7}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>reps</Text>
          </View>
        </View>
      </>
    );
  };

  // Rendu des supersets
  const renderSupersetExercise = (
    serie,
    supersetsForThisSet,
    index,
    isActive,
    textColor,
    unitColor
  ) => {
    return (
      <>
        {/* Poids principal et supersets */}
        <View style={styles.test}>
          <View
            style={[
              styles.inputContainer,
              styles.inputContainerMargin,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={formatPoids(serie.poids)}
              maxLength={7}
              onChangeText={(value) => handlePoidsChange(index, value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>kg</Text>
          </View>

          {supersetsForThisSet.map((superset, supersetIndex) => (
            <View
              key={superset.superset_id}
              style={[
                styles.inputContainerDegressif,
                isActive && styles.inputContainerActive,
                supersetIndex < supersetsForThisSet.length - 1 && {
                  marginBottom: 20,
                },
              ]}
            >
              <Text style={[styles.supersetLabel, { color: textColor }]}>
                {superset.superset_nom}
              </Text>
              <TextInput
                style={[styles.input, { color: textColor }]}
                value={formatPoids(superset.superset_poids)}
                onChangeText={(value) =>
                  handleSupersetPoidsChange(superset.superset_id, value)
                }
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.placeholder}
                keyboardAppearance="dark"
                selectionColor={"#FF6B4A"}
                editable={!checkedSets[index]}
              />
              <Text style={[styles.unit, { color: unitColor }]}>kg</Text>
            </View>
          ))}
        </View>

        {/* Répétitions principales et supersets */}
        <View style={styles.test}>
          <View
            style={[
              styles.inputContainer,
              styles.inputContainerMargin,
              isActive && styles.inputContainerActive,
            ]}
          >
            <TextInput
              style={[styles.input, { color: textColor }]}
              value={String(serie.repetitions)}
              onChangeText={(value) => handleRepetitionsChange(index, value)}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
              keyboardAppearance="dark"
              selectionColor={"#FF6B4A"}
              editable={!checkedSets[index]}
            />
            <Text style={[styles.unit, { color: unitColor }]}>reps</Text>
          </View>

          {supersetsForThisSet.map((superset, supersetIndex) => (
            <View
              key={superset.superset_id}
              style={[
                styles.inputContainerDegressif,
                isActive && styles.inputContainerActive,
                supersetIndex < supersetsForThisSet.length - 1 && {
                  marginBottom: 20,
                },
              ]}
            >
              <TextInput
                style={[styles.input, { color: textColor }]}
                value={String(superset.superset_reps || "")}
                onChangeText={(value) =>
                  handleSupersetRepsChange(superset.superset_id, value)
                }
                keyboardType="numeric"
                placeholder="0"
                placeholderTextColor={colors.placeholder}
                keyboardAppearance="dark"
                selectionColor={"#FF6B4A"}
                editable={!checkedSets[index]}
              />
              <Text style={[styles.unit, { color: unitColor }]}>reps</Text>
            </View>
          ))}
        </View>
      </>
    );
  };

  const renderSet = (serie, index) => {
    const firstUncheckedIndex = checkedSets.findIndex((checked) => !checked);
    const isActive = index === firstUncheckedIndex;
    const textColor = getTextColor(index);
    const unitColor = getUnitColor(index);

    const hasDegressifs =
      degressifs && degressifs.length > 0 && degressifs[index];
    const supersetsForThisSet = localSupersets.filter(
      (superset) => superset.superset_sets === serie.numero_serie
    );

    const renderRightActions = (progress, dragX) => {
      return (
        <View style={styles.slidebtn}>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => handleDeleteSet(serie.serie_id)}
          >
            <Text style={styles.deleteButtonText}>Supprimer</Text>
          </TouchableOpacity>
        </View>
      );
    };

    return (
      <Swipeable renderRightActions={renderRightActions}>
        <View style={styles.exerciceDetailsValue}>
          {/* Numéro de set */}
          <View style={styles.setLabelContainer}>
            <View style={[styles.setLabel, isActive && styles.setLabelActive]}>
              <Text style={[styles.setNumber, { color: textColor }]}>
                {serie.numero_serie}
              </Text>
              <Text style={[styles.setUnit, { color: unitColor }]}>set</Text>
            </View>
          </View>

          {/* Rendu conditionnel basé sur le type d'exercice */}
          {hasDegressifs
            ? renderDegressifExercise(
                serie,
                index,
                isActive,
                textColor,
                unitColor
              )
            : supersetsForThisSet.length > 0
              ? renderSupersetExercise(
                  serie,
                  supersetsForThisSet,
                  index,
                  isActive,
                  textColor,
                  unitColor
                )
              : renderStandardExercise(
                  serie,
                  index,
                  isActive,
                  textColor,
                  unitColor
                )}

          {/* Checkbox */}
          <TouchableOpacity
            style={[
              styles.checkbox,
              checkedSets[index] && styles.checkedCheckbox,
            ]}
            onPress={() => toggleCheckbox(index)}
          >
            {checkedSets[index] && (
              <icons.Check width={20} height={20} color={colors.primary} />
            )}
          </TouchableOpacity>
        </View>
      </Swipeable>
    );
  };

  return (
    <GestureHandlerRootView style={styles.container}>
      <SafeAreaView style={{ flex: 1 }}>
        <HeaderCarousel
          exercice={exercice}
          formattedDate={formattedDate}
          timer={timer}
          theme={theme}
        />
        <ScrollView style={styles.test}>
          <Text style={styles.exerciceTitle}>{exercice?.nom_exercice}</Text>
          <View style={styles.exerciceContainer}>
            {series.map((serie) => (
              <View key={`serie-${serie.serie_id}`}>
                {renderSet(serie, series.indexOf(serie))}
              </View>
            ))}
          </View>
          <TouchableOpacity
            style={styles.buttonContainer}
            onPress={handleAddSet}
          >
            <icons.Plus
              width={30}
              height={30}
              color={colors.primary}
              style={styles.icon}
            />
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    </GestureHandlerRootView>
  );
};

export default ExerciceDetail;
