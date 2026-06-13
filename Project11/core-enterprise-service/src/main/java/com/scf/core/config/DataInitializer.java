package com.scf.core.config;

import com.scf.core.entity.Enterprise;
import com.scf.core.entity.Receivable;
import com.scf.core.entity.SysUser;
import com.scf.core.repository.EnterpriseRepository;
import com.scf.core.repository.ReceivableRepository;
import com.scf.core.repository.SysUserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private SysUserRepository sysUserRepository;

    @Autowired
    private EnterpriseRepository enterpriseRepository;

    @Autowired
    private ReceivableRepository receivableRepository;

    @Override
    public void run(String... args) {
        if (sysUserRepository.count() > 0) {
            return;
        }

        SysUser admin = new SysUser();
        admin.setUsername("admin");
        admin.setPassword("admin123");
        admin.setRealName("系统管理员");
        admin.setRole("ADMIN");
        admin.setStatus(1);
        sysUserRepository.save(admin);

        Enterprise huawei = new Enterprise();
        huawei.setEnterpriseName("华为技术有限公司");
        huawei.setUnifiedSocialCode("9144030071526726XG");
        huawei.setCreditCode("9144030071526726XG");
        huawei.setLegalPerson("任正非");
        huawei.setContactPhone("0755-28780808");
        huawei.setAddress("深圳市龙岗区坂田华为基地");
        huawei.setCreditRating("AAA");
        huawei.setEnterpriseType("CORE");
        huawei.setStatus("ACTIVE");
        enterpriseRepository.save(huawei);

        Enterprise zte = new Enterprise();
        zte.setEnterpriseName("中兴通讯股份有限公司");
        zte.setUnifiedSocialCode("9144030027939873XH");
        zte.setCreditCode("9144030027939873XH");
        zte.setLegalPerson("李自学");
        zte.setContactPhone("0755-26770000");
        zte.setAddress("深圳市南山区高新技术产业园");
        zte.setCreditRating("AA");
        zte.setEnterpriseType("CORE");
        zte.setStatus("ACTIVE");
        enterpriseRepository.save(zte);

        Enterprise dist1 = new Enterprise();
        dist1.setEnterpriseName("深圳芯海科技有限公司");
        dist1.setUnifiedSocialCode("91440300693982127K");
        dist1.setCreditCode("91440300693982127K");
        dist1.setLegalPerson("张伟");
        dist1.setContactPhone("0755-86001111");
        dist1.setAddress("深圳市南山区科技园");
        dist1.setCreditRating("A");
        dist1.setEnterpriseType("DISTRIBUTOR");
        dist1.setStatus("ACTIVE");
        enterpriseRepository.save(dist1);

        Enterprise dist2 = new Enterprise();
        dist2.setEnterpriseName("上海微电子分销有限公司");
        dist2.setUnifiedSocialCode("91310000754321098M");
        dist2.setCreditCode("91310000754321098M");
        dist2.setLegalPerson("李明");
        dist2.setContactPhone("021-54002222");
        dist2.setAddress("上海市浦东新区张江高科");
        dist2.setCreditRating("BBB");
        dist2.setEnterpriseType("DISTRIBUTOR");
        dist2.setStatus("ACTIVE");
        enterpriseRepository.save(dist2);

        Enterprise logistics = new Enterprise();
        logistics.setEnterpriseName("顺丰供应链管理有限公司");
        logistics.setUnifiedSocialCode("91440300589234567P");
        logistics.setCreditCode("91440300589234567P");
        logistics.setLegalPerson("王卫");
        logistics.setContactPhone("0755-36663333");
        logistics.setAddress("深圳市宝安区机场物流园");
        logistics.setCreditRating("A");
        logistics.setEnterpriseType("LOGISTICS");
        logistics.setStatus("ACTIVE");
        enterpriseRepository.save(logistics);

        Receivable r1 = new Receivable();
        r1.setEnterpriseId(huawei.getId());
        r1.setReceivableNo("REC-2024-001");
        r1.setAmount(new BigDecimal("1500000"));
        r1.setDebtorName("深圳芯海科技有限公司");
        r1.setDebtorCreditCode("91440300693982127K");
        r1.setDueDate(LocalDate.of(2025, 3, 15));
        r1.setStatus("PENDING");
        receivableRepository.save(r1);

        Receivable r2 = new Receivable();
        r2.setEnterpriseId(huawei.getId());
        r2.setReceivableNo("REC-2024-002");
        r2.setAmount(new BigDecimal("2800000"));
        r2.setDebtorName("上海微电子分销有限公司");
        r2.setDebtorCreditCode("91310000754321098M");
        r2.setDueDate(LocalDate.of(2025, 6, 30));
        r2.setStatus("CONFIRMED");
        receivableRepository.save(r2);

        Receivable r3 = new Receivable();
        r3.setEnterpriseId(zte.getId());
        r3.setReceivableNo("REC-2024-003");
        r3.setAmount(new BigDecimal("950000"));
        r3.setDebtorName("深圳芯海科技有限公司");
        r3.setDebtorCreditCode("91440300693982127K");
        r3.setDueDate(LocalDate.of(2025, 4, 20));
        r3.setStatus("PENDING");
        receivableRepository.save(r3);

        Receivable r4 = new Receivable();
        r4.setEnterpriseId(huawei.getId());
        r4.setReceivableNo("REC-2024-004");
        r4.setAmount(new BigDecimal("5000000"));
        r4.setDebtorName("上海微电子分销有限公司");
        r4.setDebtorCreditCode("91310000754321098M");
        r4.setDueDate(LocalDate.of(2025, 9, 30));
        r4.setStatus("DISPUTED");
        receivableRepository.save(r4);

        Receivable r5 = new Receivable();
        r5.setEnterpriseId(zte.getId());
        r5.setReceivableNo("REC-2024-005");
        r5.setAmount(new BigDecimal("3200000"));
        r5.setDebtorName("上海微电子分销有限公司");
        r5.setDebtorCreditCode("91310000754321098M");
        r5.setDueDate(LocalDate.of(2025, 12, 15));
        r5.setStatus("CONFIRMED");
        receivableRepository.save(r5);
    }
}
