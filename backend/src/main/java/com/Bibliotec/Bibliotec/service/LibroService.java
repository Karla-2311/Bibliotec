package com.Bibliotec.Bibliotec.service;

import java.util.Comparator;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.Bibliotec.Bibliotec.dto.AutorResponse;
import com.Bibliotec.Bibliotec.dto.LibroRequest;
import com.Bibliotec.Bibliotec.dto.LibroResponse;
import com.Bibliotec.Bibliotec.dto.PageResponse;
import com.Bibliotec.Bibliotec.entity.Autor;
import com.Bibliotec.Bibliotec.entity.Libro;
import com.Bibliotec.Bibliotec.exception.ConflictoException;
import com.Bibliotec.Bibliotec.exception.RecursoNoEncontradoException;
import com.Bibliotec.Bibliotec.exception.ReglaNegocioException;
import com.Bibliotec.Bibliotec.repository.AutorRepository;
import com.Bibliotec.Bibliotec.repository.LibroRepository;
import com.Bibliotec.Bibliotec.repository.PrestamoRepository;

@Service
public class LibroService {

    private static final Set<String> CAMPOS_ORDENABLES = Set.of("titulo", "anio", "categoria", "id");

    private final LibroRepository libroRepository;
    private final AutorRepository autorRepository;
    private final PrestamoRepository prestamoRepository;

    public LibroService(LibroRepository libroRepository,
                        AutorRepository autorRepository,
                        PrestamoRepository prestamoRepository) {
        this.libroRepository = libroRepository;
        this.autorRepository = autorRepository;
        this.prestamoRepository = prestamoRepository;
    }

    @Transactional(readOnly = true)
    public PageResponse<LibroResponse> listar(String busqueda, String categoria, Boolean disponible,
                                              int page, int size, String sortBy, String dir) {
        String campo = CAMPOS_ORDENABLES.contains(sortBy) ? sortBy : "titulo";
        Sort.Direction direccion = "desc".equalsIgnoreCase(dir) ? Sort.Direction.DESC : Sort.Direction.ASC;
        Sort orden = Sort.by(direccion, campo).and(Sort.by("id"));

        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 50), orden);

        Page<LibroResponse> resultado = libroRepository
                .buscar(patron(busqueda), limpiar(categoria), disponible, pageable)
                .map(this::aResponse);

        return PageResponse.de(resultado);
    }

    @Transactional(readOnly = true)
    public List<String> categorias() {
        return libroRepository.listarCategorias();
    }

    @Transactional(readOnly = true)
    public LibroResponse obtener(Long id) {
        return aResponse(buscarPorId(id));
    }

    @Transactional
    public LibroResponse crear(LibroRequest req) {
        String isbn = req.isbn().trim();
        if (libroRepository.existsByIsbn(isbn)) {
            throw new ConflictoException("Ya existe un libro con ese ISBN");
        }

        Libro l = new Libro();
        l.setTitulo(req.titulo().trim());
        l.setIsbn(isbn);
        l.setCategoria(req.categoria().trim());
        l.setAnio(req.anio());
        l.setEjemplaresTotales(req.ejemplaresTotales());
        l.setEjemplaresDisponibles(req.ejemplaresTotales());
        l.setAutores(cargarAutores(req.autorIds()));

        return aResponse(libroRepository.save(l));
    }

    @Transactional
    public LibroResponse actualizar(Long id, LibroRequest req) {
        Libro l = buscarPorId(id);
        String isbn = req.isbn().trim();

        if (libroRepository.existsByIsbnAndIdNot(isbn, id)) {
            throw new ConflictoException("Ya existe otro libro con ese ISBN");
        }

        int prestados = l.getEjemplaresTotales() - l.getEjemplaresDisponibles();
        if (req.ejemplaresTotales() < prestados) {
            throw new ReglaNegocioException("No puedes dejar menos ejemplares (" + req.ejemplaresTotales()
                    + ") que los prestados actualmente (" + prestados + ")");
        }

        l.setTitulo(req.titulo().trim());
        l.setIsbn(isbn);
        l.setCategoria(req.categoria().trim());
        l.setAnio(req.anio());
        l.setEjemplaresTotales(req.ejemplaresTotales());
        l.setEjemplaresDisponibles(req.ejemplaresTotales() - prestados);
        l.setAutores(cargarAutores(req.autorIds()));

        return aResponse(libroRepository.save(l));
    }

    @Transactional
    public void eliminar(Long id) {
        Libro l = buscarPorId(id);
        if (prestamoRepository.existsByLibroId(id)) {
            throw new ConflictoException("No se puede eliminar: el libro tiene préstamos registrados");
        }
        libroRepository.delete(l);
    }

    // ---------- auxiliares ----------

    private Libro buscarPorId(Long id) {
        return libroRepository.findById(id)
                .orElseThrow(() -> new RecursoNoEncontradoException("No existe un libro con id " + id));
    }

    private Set<Autor> cargarAutores(Set<Long> ids) {
        List<Autor> encontrados = autorRepository.findAllById(ids);
        if (encontrados.size() != ids.size()) {
            throw new ReglaNegocioException("Uno o más autores seleccionados no existen");
        }
        return new HashSet<>(encontrados);
    }

    private LibroResponse aResponse(Libro l) {
        List<AutorResponse> autores = l.getAutores().stream()
                .sorted(Comparator.comparing(Autor::getNombre))
                .map(a -> new AutorResponse(a.getId(), a.getNombre()))
                .toList();

        return new LibroResponse(l.getId(), l.getTitulo(), l.getIsbn(), l.getCategoria(), l.getAnio(),
                l.getEjemplaresTotales(), l.getEjemplaresDisponibles(), autores);
    }

    private String patron(String texto) {
        return (texto == null || texto.isBlank()) ? null : "%" + texto.trim().toLowerCase() + "%";
    }

    private String limpiar(String texto) {
        return (texto == null || texto.isBlank()) ? null : texto.trim().toLowerCase();
    }
}
