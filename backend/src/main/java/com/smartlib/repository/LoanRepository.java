package com.smartlib.repository;

import com.smartlib.entity.Loan;
import com.smartlib.entity.LoanStatus;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface LoanRepository extends JpaRepository<Loan, Long>, JpaSpecificationExecutor<Loan> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select l from Loan l where l.id = :id")
    Optional<Loan> findByIdForUpdate(@Param("id") Long id);

    @EntityGraph(attributePaths = {"book", "user"})
    Page<Loan> findByUserId(Long userId, Pageable pageable);

    @EntityGraph(attributePaths = {"book", "user"})
    Page<Loan> findByUserIdAndStatus(Long userId, LoanStatus status, Pageable pageable);

    @EntityGraph(attributePaths = {"book", "user"})
    Page<Loan> findByUserIdAndStatusAndDueAtBefore(Long userId, LoanStatus status, Instant now, Pageable pageable);

    @EntityGraph(attributePaths = {"book", "user"})
    Page<Loan> findByUserIdAndStatusAndDueAtGreaterThanEqual(Long userId, LoanStatus status, Instant now,
                                                             Pageable pageable);

    boolean existsByBookId(Long bookId);

    boolean existsByBookIdAndStatus(Long bookId, LoanStatus status);

    boolean existsByUserIdAndBookIdAndStatus(Long userId, Long bookId, LoanStatus status);

    long countByStatus(LoanStatus status);

    long countByStatusAndDueAtBefore(LoanStatus status, Instant now);
}
