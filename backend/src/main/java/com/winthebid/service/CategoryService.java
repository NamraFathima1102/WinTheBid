package com.winthebid.service;

import com.winthebid.dto.CategoryDtos.CategoryRequest;
import com.winthebid.dto.CategoryDtos.CategoryResponse;
import com.winthebid.entity.Category;
import com.winthebid.exception.ConflictException;
import com.winthebid.exception.NotFoundException;
import com.winthebid.repository.AuctionRepository;
import com.winthebid.repository.CategoryRepository;
import com.winthebid.util.Text;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final AuctionRepository auctionRepository;
    private final AuctionMapper auctionMapper;

    @Transactional(readOnly = true)
    public List<CategoryResponse> list() {
        return categoryRepository.findAll().stream().map(auctionMapper::toCategory).toList();
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        String name = request.name().trim();
        if (categoryRepository.existsByNameIgnoreCase(name)) {
            throw new ConflictException("That category already exists.");
        }
        Category category = new Category();
        apply(category, name, request);
        return auctionMapper.toCategory(categoryRepository.save(category));
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Category not found."));
        String name = request.name().trim();
        categoryRepository.findByNameIgnoreCase(name)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ConflictException("That category already exists.");
                });
        apply(category, name, request);
        return auctionMapper.toCategory(category);
    }

    @Transactional
    public void delete(Long id) {
        if (!categoryRepository.existsById(id)) {
            throw new NotFoundException("Category not found.");
        }
        long listings = auctionRepository.countByCategoryId(id);
        if (listings > 0) {
            throw new ConflictException("Move or remove the " + listings + " listing"
                    + (listings == 1 ? "" : "s") + " in this category first.");
        }
        categoryRepository.deleteById(id);
    }

    private void apply(Category category, String name, CategoryRequest request) {
        category.setName(name);
        category.setDescription(Text.trimToNull(request.description()));
        category.setIconName(Text.trimToNull(request.iconName()));
    }
}
