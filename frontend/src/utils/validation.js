export const validerEmail = (email) => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return 'L\'email est requis';
    if (!regex.test(email)) return 'Format d\'email invalide';
    return '';
  };
  
  export const validerMotDePasse = (motDePasse) => {
    if (!motDePasse) return 'Le mot de passe est requis';
    if (motDePasse.length < 6) return 'Le mot de passe doit contenir au moins 6 caracteres';
    return '';
  };
  
  export const validerNom = (nom) => {
    if (!nom || nom.trim().length < 2) return 'Le nom doit contenir au moins 2 caracteres';
    return '';
  };
  
  export const validerChampRequis = (valeur, nomChamp) => {
    if (!valeur || (typeof valeur === 'string' && !valeur.trim())) {
      return `${nomChamp} est requis`;
    }
    return '';
  };
  
  export const validerNombrePositif = (valeur, nomChamp) => {
    if (valeur === '' || valeur === null || valeur === undefined) return `${nomChamp} est requis`;
    if (Number(valeur) < 1) return `${nomChamp} doit etre superieur a 0`;
    return '';
  };