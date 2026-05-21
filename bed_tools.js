function main(c) {
    var s = c.getSubject();
    var ui = mappet.createUI(c, "handler").background().closable(true);

    var lt = ui.layout();
    // Центрируем основную панель
    lt.current.id("main_frame").rxy(0.5, 0.5).wh(250, 165).anchor(0.5, 0.5);

    // Оформление под админ-панель
    lt.graphics().rxy(0, 0).rwh(1, 1).rect(0, 0, 1, 1, 0xff1c1c1c);
    lt.graphics().rxy(0, 0).rwh(1, 0.15).rect(0, 0, 1, 1, 0xff2d2d2d);

    lt.label("§6§lBED DATA COLLECTOR").rx(0.5, 0).ry(0.02, 0).anchor(0.5, 0);

    lt.button("§f§lЗАПИСАТЬ БЛОК").id("btnSaveBed")
        .rx(0.5, 0).ry(0.2, 0).wh(200, 20).anchor(0.5, 0);

    // В McLib textarea принимает текст через .label()
    lt.textarea("").id("outputCode")
        .rx(0.5, 0).ry(0.4, 0).wh(230, 80).anchor(0.5, 0);

    lt.label("§7Наведись на кровать и нажми кнопку").id("statusLabel")
        .rx(0.5, 0).ry(0.92, 0).anchor(0.5, 1);

    s.openUI(ui, true);
}

function handler(c) {
    var s = c.getSubject();
    var uiContext = s.getUIContext();

    if (!uiContext || uiContext.isClosed()) return;

    if (uiContext.getLast() == "btnSaveBed") {
        // Используем rayTrace напрямую от субъекта
        var ray = s.rayTrace(10);

        if (ray && ray.isBlock()) {
            var pPos = s.getPosition();
            var block = ray.getBlock();

            // Получаем поворот игрока через getYaw (как в оригинальном коде)
            var yaw = 0;
            try {
                yaw = s.getYaw();
            } catch (e) {
                // Запасной вариант если getYaw недоступен
                yaw = s.getNBT().getList("Rotation", 5).getFloat(0);
            }

            // Округляем до 90 градусов для кроватей
            var rot = Math.round(yaw / 90) * 90;
            while (rot < 0) rot += 360;
            while (rot >= 360) rot -= 360;

            // Формируем строку данных
            var res = '{\n' +
                '    "playerPos": mappet.vector(' + pPos.x.toFixed(1) + ', ' + pPos.y.toFixed(1) + ', ' + pPos.z.toFixed(1) + '),\n' +
                '    "pos": mappet.vector(' + (block.x + 0.5) + ', ' + (block.y + 0.5) + ', ' + (block.z + 0.5) + '),\n' +
                '    "rot": ' + rot + '\n' +
                '},';

            var output = uiContext.get("outputCode");
            var status = uiContext.get("statusLabel");

            // ВАЖНО: используем .label() вместо .text()
            if (output) output.label(res);
            if (status) status.label("§a§lГОТОВО! Скопировано в буфер");

            // Дополнительно копируем в буфер обмена и уведомляем в чат
            s.setClipboard(res);
            s.send("§7[§6Collector§7] §fДанные блока скопированы!");

            uiContext.sendToPlayer();
            s.playSound("minecraft:entity.experience_orb.pickup", pPos.x, pPos.y, pPos.z, 0.5, 1.2);
        } else {
            var statusErr = uiContext.get("statusLabel");
            if (statusErr) statusErr.label("§cОшибка: Цель не является блоком!");
            uiContext.sendToPlayer();
            s.playSound("minecraft:block.note.bass", s.getPosition().x, s.getPosition().y, s.getPosition().z, 1.0, 0.5);
        }
    }
}