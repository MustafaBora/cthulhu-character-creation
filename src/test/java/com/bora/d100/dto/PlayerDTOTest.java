package com.bora.d100.dto;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import static org.junit.jupiter.api.Assertions.*;

class PlayerDTOTest {
    private final JsonMapper json = new JsonMapper();

    @Test
    void newCharacterDefaultsToEditableWhenReadonlyIsMissingOrNull() throws Exception {
        var body = (tools.jackson.databind.node.ObjectNode) json.valueToTree(new PlayerDTO());
        body.put("APP", 30);
        body.remove("readonly");
        var player = json.readValue(body.toString(), PlayerDTO.class);
        assertFalse(player.isReadonly());
        assertEquals(30, player.getAPP());
        body.putNull("readonly");
        assertFalse(json.readValue(body.toString(), PlayerDTO.class).isReadonly());
        body.put("readonly", true);
        assertTrue(json.readValue(body.toString(), PlayerDTO.class).isReadonly());
    }
}
