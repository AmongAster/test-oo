function main(c) {
    let s = c.getSubject();
    if (s.getStates().getNumber("isAdmin") !== 1) {
        return;
    }

    let world = c.getServer().getWorld(0);
    let entityData = s.getEntityData();
    let pos = s.getPosition();
    let gameDataStr = c.getServer().getStates().getString("gameData");
    let gameData = gameDataStr ? JSON.parse(gameDataStr) : { isContinues: false };

    let ui = mappet.createUI(c, "handler").background();
    ui.current.keybind(2, "gm_1", "Creative");
    ui.current.keybind(3, "gm_2", "Adventure");
    ui.current.keybind(4, "gm_3", "Spectator");

    let players = Java.from(c.getServer().getAllPlayers());
    let entities = [];

    world.getEntities(
        pos.x - 32, pos.y - 32, pos.z - 32,
        pos.x + 32, pos.y + 32, pos.z + 32,
        true
    ).forEach(function(ent) {
        if (ent.isNPC() && ent.getNpcId() === "item") {
            entities.push(ent);
        }
    });

    let mainlt = ui.layout();
    mainlt.current
        .id("mainlt")
        .rx(0.5, 0).ry(0.5, 0)
        .rw(0, 65).rh(0, 65)
        .anchor(0.5, 0.5);

    mainlt.graphics()
        .rx(0.5, 0).ry(0.5, 0)
        .rw(1, 0).rh(1, 0)
        .anchor(0.5, 0.5)
        .gradient(0x836c6c5e, 0x8320201c)
        .rwh(1, 1);

    let playerNames = players.map(function(p) { return p.getName(); });
    let select = 0;
    for (let i = 0; i < playerNames.length; i++) {
        if (playerNames[i] === s.getName()) select = i;
    }

    mainlt.stringList(playerNames, select)
        .id("StringPlayer")
        .rx(0, -10).ry(0, 5).rw(0, 70).rh(1, -10).anchor(1, 0);

    mainlt.icon(gameData.isContinues ? "pause" : "play")
        .id("play_pause")
        .rx(0.5, 0).ry(0.5, 0).wh(20, 20).anchor(0.5)
        .tooltip("§eЛКМ: §fПауза/Старт\n§cПКМ: §fПропустить стадию")
        .context("rightload", "skip", "§fПропустить стадию", 0xcc0000);

    mainlt.icon("refresh")
        .id("game_reset")
        .rx(0.5, 15).ry(0.5, -15).wh(20, 20).anchor(0.5)
        .tooltip("§6Управление игрой §7(ПКМ)")
        .context("solid_dislike", "game_end", "§fЗавершить игру", 0x880000)
        .context("solid_like", "game_start", "§fНачать игру", 0x008800);

    mainlt.icon("computer_map")
        .id("tp_player")
        .rx(0.5, 0).ry(0.5, -15).wh(20, 20).anchor(0.5)
        .tooltip("§bТП §fк выбранному игроку\n§7(ПКМ: Выбранного в Лобби)")
        .context("sphere", "tp_Lobby", "§fТП выбранного в Лобби", 0xe45100);

    mainlt.icon("tools_tnt")
        .id("blockBreak")
        .rx(0.5, -16).ry(0.5, -15).wh(20, 20).anchor(0.5)
        .tooltip("§cРазрушение блоков §fвыбранному");

    mainlt.icon("adminpanel_user")
        .id("roleChange")
        .rx(0.5, 15).ry(0.5, 0).wh(20, 20).anchor(0.5)
        .tooltip("§eЛКМ: §fУзнать роль\n§6ПКМ: §fСменить роль")
        .context("emoji_cool", "roleChange_owner", "§fOwner", 0xe48500)
        .context("emoji_relaxed", "roleChange_stranger", "§fStranger", 0x008800)
        .context("emoji_skull_small", "roleChange_monster", "§fMonster", 0x880000);

    mainlt.icon("material")
        .id("coord")
        .rx(0.5, 0).ry(0.5, 15).wh(20, 20).anchor(0.5)
        .tooltip("§dКоординаты §7(ПКМ)")
        .context("block", "block", "§fPos Игрока (Выбр.)", 0xffffff)
        .context("visible", "camera", "§fPos Взгляда (Админ)", 0xffffff)
        .context("more", "blockData", "§fNBT Блока", 0xffffff)
        .context("file", "blockMeta", "§fMeta Блока", 0xffffff);

    mainlt.icon("computer_cassete")
        .id("plData")
        .rx(0.5, -16).ry(0.5, 0).wh(20, 20).anchor(0.5)
        .tooltip("§aИнфо §fвыбранного игрока");

    s.openUI(ui, true);
    entityData.setString("inUI", "ui_admin");
}

function handler(c) {
    try {
        let s = c.getSubject();
        let uiContext = s.getUIContext();
        if (uiContext.isClosed()) {
            s.getEntityData().remove("inUI");
            return;
        }

        let data = uiContext.data;
        let targetName = data.getString("StringPlayer");
        let puppet = c.getServer().getPlayer(targetName);
        if (!puppet) return;

        let gameData = JSON.parse(c.getServer().getStates().getString("gameData") || "{}");
        let lastId = uiContext.getLast();
        let contextId = uiContext.getContext();

        if (lastId === "play_pause") {
            gameData.isContinues = gameData.isContinues ? 0 : 1;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            s.send("§e[TIME] §fСтатус времени: " + (gameData.isContinues ? "§aИДЕТ" : "§cПАУЗА"));
            uiContext.get("play_pause").icon(gameData.isContinues ? "pause" : "play");
            uiContext.sendToPlayer();
        }

        if (contextId === "skip") {
            gameData.time = 0;
            c.getServer().getStates().setString("gameData", JSON.stringify(gameData));
            s.send("§c[DEV] §fСтадия пропущена.");
            s.closeUI();
        }

        if (contextId === "game_start") {
            c.getServer().executeScript("game.js", "start");
            s.send("§6[GAME] §fЗапуск (game.js)");
            s.closeUI();
        }

        if (contextId === "game_end") {
            c.getServer().executeScript("game.js", "end");
            s.send("§6[GAME] §fЗавершение (game.js)");
            s.closeUI();
        }

        if (puppet) {
            if (lastId === "blockBreak") {
                let state = puppet.getStates().getString("canDestroyBlocks") === "true";
                puppet.getStates().setString("canDestroyBlocks", state ? "false" : "true");
                s.send("§c[BLOCKS] §7Игрок: §f" + puppet.getName() + " §7| Ломание: " + (!state ? "§aВКЛ" : "§cВЫКЛ"));
            }

            if (lastId === "roleChange") {
                let pData = JSON.parse(puppet.getStates().getString("playerData") || "{}");
                let roleMap = {"stranger":"§7Странник", "monster":"§cНечисть", "owner":"§6Хозяин"};
                s.send("§e[ROLE] §7Игрок: §f" + puppet.getName() + " §7| Роль: " + (roleMap[pData.role] || "§8Нет"));
            } else if (contextId && contextId.indexOf("roleChange_") === 0) {
                let pData = JSON.parse(puppet.getStates().getString("playerData") || "{}");
                pData.role = contextId.replace("roleChange_", "");
                puppet.getStates().setString("playerData", JSON.stringify(pData));
                
                let roleMap = {"stranger":"§7Странник", "monster":"§cНечисть", "owner":"§6Хозяин"};
                s.send("§a[ROLE] §7Установлена роль " + (roleMap[pData.role] || pData.role) + " §7для §f" + puppet.getName());
                
                puppet.getStates().setString("updateHudInfo", "");
                puppet.executeScript("hud_info.js");
            }

            if (lastId === "plData") {
                let rawData = puppet.getStates().getString("playerData");
                if (!rawData) {
                    s.send("§c[DATA] §7Данные для §f" + puppet.getName() + " §7не найдены.");
                } else {
                    let p = JSON.parse(rawData);
                    let roleMap = {"stranger":"§7Странник", "monster":"§cНечисть", "owner":"§6Хозяин"};
                    s.send("§8§m          §r §a§lИНФО: §f§l" + (p.name || puppet.getName()) + " §8§m          ");
                    s.send("§7Аккаунт: §f" + puppet.getName());
                    s.send("§7Роль: " + (roleMap[p.role] || "§8Нет"));
                    s.send("§7HP: §4❤ §f" + p.hp);
                    s.send("§7Характер: §e" + (p.character || "§8-"));
                    s.send("§7Поведение: §d" + (p.behaviour || "§8-"));
                    s.send("§7Температура: §b" + (p.temperature || "36.6") + "°C");
                    s.send("§8§m                                      ");
                }
            }

            if (lastId === "tp_player") {
                let p = puppet.getPosition();
                s.setPosition(p.x, p.y, p.z);
                s.send("§b[TP] §7Вы переместились к §f" + puppet.getName());
            }

            if (contextId === "tp_Lobby") {
                puppet.setPosition(-8.5, 22, 26.5);
                s.send("§b[TP] §f" + puppet.getName() + " §7отправлен в Лобби.");
            }

            let key = uiContext.getHotkey();
            if (key && key.indexOf("gm_") === 0) {
                puppet.setGameMode(parseInt(key.split("_")[1]));
                s.send("§d[GM] §f" + puppet.getName() + " §7-> Mode " + key.split("_")[1]);
            }
        }

        if (contextId === "block") {
            let p = puppet ? puppet.getPosition() : s.getPosition();
            let coords = Math.floor(p.x) + ", " + Math.floor(p.y) + ", " + Math.floor(p.z);
            s.setClipboard(coords);
            s.send("§d[COORD] §7Координаты скопированы: §e" + coords);
        }

        if (contextId === "camera") {
            let ray = s.rayTrace(50);
            if (ray.isBlock()) {
                let b = ray.getBlock();
                let coords = b.x + ", " + b.y + ", " + b.z;
                s.setClipboard(coords);
                s.send("§d[COORD] §7Блок взгляда скопирован.");
            }
        }

        if (contextId === "blockData") {
            let ray = s.rayTrace(10);
            if (ray.isBlock()) {
                let te = c.getWorld().getTileEntity(ray.getBlock().x, ray.getBlock().y, ray.getBlock().z);
                if (te) {
                    s.setClipboard(te.getData());
                    s.send("§d[NBT] §7Данные блока в буфере.");
                }
            }
        }

        if (contextId === "blockMeta") {
            let ray = s.rayTrace(10);
            if (ray.isBlock()) {
                let m = c.getWorld().getBlock(ray.getBlock().x, ray.getBlock().y, ray.getBlock().z).getMeta();
                s.setClipboard(m);
                s.send("§d[META] §7Мета блока: §e" + m);
            }
        }
    } catch (e) {}
}