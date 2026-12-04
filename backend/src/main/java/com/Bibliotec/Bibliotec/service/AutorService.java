package com.Bibliotec.Bibliotec.service;

import java.util.List;

import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Bibliotec.Bibliotec.dto.AutorResponse;
import com.Bibliotec.Bibliotec.repository.AutorRepository;

@Service
public class AutorService {

    private final AutorRepository autorRepository;

    public AutorService(AutorRepository autorRepository) {
        this.autorRepository = autorRepository;
    }

    @Transactional(readOnly = true)
    public List<AutorResponse> listar() {
        return autorRepository.findAll(Sort.by("nombre")).stream()
                .map(a -> new AutorResponse(a.getId(), a.getNombre()))
                .toList();
    }
}
