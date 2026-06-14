package com.crossborder.config;

import org.hibernate.dialect.Dialect;
import org.hibernate.dialect.DmlTargetColumnQualifierSupport;
import org.hibernate.dialect.DatabaseVersion;
import org.hibernate.dialect.identity.IdentityColumnSupport;
import org.hibernate.dialect.identity.IdentityColumnSupportImpl;
import org.hibernate.dialect.pagination.LimitHandler;
import org.hibernate.dialect.pagination.OffsetFetchLimitHandler;
import org.hibernate.engine.jdbc.dialect.spi.DialectResolutionInfo;
import org.hibernate.engine.jdbc.dialect.spi.DialectResolver;
import org.hibernate.boot.registry.StandardServiceRegistryBuilder;
import org.hibernate.service.spi.ServiceContributor;

import java.sql.Types;

public class SQLiteDialect extends Dialect {

    public SQLiteDialect() {
    }

    public SQLiteDialect(DatabaseVersion version) {
        super(version);
    }

    public SQLiteDialect(DialectResolutionInfo info) {
        super(info);
    }

    @Override
    protected String columnType(int sqlTypeCode) {
        return switch (sqlTypeCode) {
            case Types.BIT, Types.BOOLEAN -> "boolean";
            case Types.TINYINT -> "tinyint";
            case Types.SMALLINT -> "smallint";
            case Types.INTEGER -> "integer";
            case Types.BIGINT -> "bigint";
            case Types.FLOAT, Types.REAL -> "float";
            case Types.DOUBLE -> "double";
            case Types.NUMERIC -> "numeric";
            case Types.DECIMAL -> "decimal";
            case Types.CHAR -> "char";
            case Types.VARCHAR -> "varchar";
            case Types.LONGVARCHAR, Types.CLOB -> "text";
            case Types.DATE -> "date";
            case Types.TIME -> "time";
            case Types.TIMESTAMP -> "datetime";
            case Types.BLOB, Types.VARBINARY, Types.LONGVARBINARY -> "blob";
            default -> super.columnType(sqlTypeCode);
        };
    }

    @Override
    public IdentityColumnSupport getIdentityColumnSupport() {
        return new IdentityColumnSupportImpl() {
            @Override
            public boolean supportsIdentityColumns() {
                return false;
            }
        };
    }

    @Override
    public LimitHandler getLimitHandler() {
        return OffsetFetchLimitHandler.INSTANCE;
    }

    @Override
    public boolean supportsIfExistsBeforeTableName() {
        return true;
    }

    @Override
    public boolean supportsCascadeDelete() {
        return false;
    }

    @Override
    public String getAddColumnString() {
        return "add column";
    }

    @Override
    public boolean dropConstraints() {
        return false;
    }

    @Override
    public String getForUpdateString() {
        return "";
    }

    @Override
    public boolean supportsIfExistsAfterTableName() {
        return false;
    }

    @Override
    public DmlTargetColumnQualifierSupport getDmlTargetColumnQualifierSupport() {
        return DmlTargetColumnQualifierSupport.NONE;
    }

    public static class SQLiteDialectResolver implements DialectResolver {
        @Override
        public Dialect resolveDialect(DialectResolutionInfo info) {
            if (info.getDatabaseName().toLowerCase().contains("sqlite")) {
                return new SQLiteDialect(info);
            }
            return null;
        }
    }

    public static class SQLiteServiceContributor implements ServiceContributor {
        @Override
        public void contribute(StandardServiceRegistryBuilder registryBuilder) {
            registryBuilder.addService(DialectResolver.class, new SQLiteDialectResolver());
        }
    }
}
