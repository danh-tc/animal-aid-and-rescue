package com.aar.common.storage;

import com.aar.pet.Pet;
import com.aar.pet.PetRepository;
import com.aar.rescue.RescueReport;
import com.aar.rescue.RescueReportRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.function.Function;
import java.util.function.LongFunction;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;
import org.springframework.web.multipart.MultipartFile;

@Component
@Profile("dev")
public class DevPhotoSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DevPhotoSeeder.class);
    private static final String BASE = "dev-photos/";

    private final PetRepository pets;
    private final RescueReportRepository reports;
    private final AttachmentRepository attachments;
    private final StorageService storage;
    private final ObjectMapper json;

    public DevPhotoSeeder(PetRepository pets, RescueReportRepository reports, AttachmentRepository attachments,
                          StorageService storage, ObjectMapper json) {
        this.pets = pets;
        this.reports = reports;
        this.attachments = attachments;
        this.storage = storage;
        this.json = json;
    }

    @Override
    public void run(ApplicationArguments args) throws IOException {
        ClassPathResource manifest = new ClassPathResource(BASE + "manifest.json");
        if (!manifest.exists()) {
            return;
        }
        JsonNode root;
        try (InputStream in = manifest.getInputStream()) {
            root = json.readTree(in);
        }
        int petCount = seed(root.path("pets"), AttachmentOwner.PET,
            code -> pets.findByCode(code).map(Pet::getId), attachments::findByPetIdOrderById);
        int reportCount = seed(root.path("reports"), AttachmentOwner.RESCUE_REPORT,
            code -> reports.findByCode(code).map(RescueReport::getId), attachments::findByReportIdOrderById);
        if (petCount + reportCount > 0) {
            log.info("Đã gắn ảnh mẫu cho {} thú và {} báo cáo trong dữ liệu dev", petCount, reportCount);
        }
    }

    /** Attaches the listed photos to each owner found by code, skipping owners that already have attachments. */
    private int seed(JsonNode node, AttachmentOwner owner, Function<String, Optional<Long>> idByCode,
                     LongFunction<List<Attachment>> existing) throws IOException {
        int seeded = 0;
        for (Iterator<Map.Entry<String, JsonNode>> it = node.fields(); it.hasNext(); ) {
            Map.Entry<String, JsonNode> entry = it.next();
            Optional<Long> id = idByCode.apply(entry.getKey());
            if (id.isEmpty() || !existing.apply(id.get()).isEmpty()) {
                continue;
            }
            List<MultipartFile> files = new ArrayList<>();
            for (JsonNode name : entry.getValue()) {
                ClassPathResource photo = new ClassPathResource(BASE + name.asText());
                try (InputStream in = photo.getInputStream()) {
                    files.add(new BytesFile(name.asText(), in.readAllBytes()));
                }
            }
            storage.store(owner, id.get(), files);
            seeded++;
        }
        return seeded;
    }

    private record BytesFile(String name, byte[] bytes) implements MultipartFile {

        @Override public String getName() { return "files"; }
        @Override public String getOriginalFilename() { return name; }
        @Override public String getContentType() { return name.endsWith(".png") ? "image/png" : "image/jpeg"; }
        @Override public boolean isEmpty() { return bytes.length == 0; }
        @Override public long getSize() { return bytes.length; }
        @Override public byte[] getBytes() { return bytes; }
        @Override public InputStream getInputStream() { return new ByteArrayInputStream(bytes); }
        @Override public void transferTo(File dest) throws IOException { Files.write(dest.toPath(), bytes); }
        @Override public void transferTo(Path dest) throws IOException { Files.write(dest, bytes); }
    }
}
