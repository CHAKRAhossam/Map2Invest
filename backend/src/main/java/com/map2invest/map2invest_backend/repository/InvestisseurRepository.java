package com.map2invest.map2invest_backend.repository;


import com.map2invest.map2invest_backend.model.Investisseur;
import com.map2invest.map2invest_backend.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface InvestisseurRepository extends JpaRepository<Investisseur, Long> {
    // Tu peux ajouter des méthodes personnalisées si nécessaire
    boolean existsByUser(User user);

}
