#ifndef ATTTRIBUTES_H
#define ATTTRIBUTES_H

#include <ArduinoJson.h>

void requestSharedAttributes();
void requestClientSyncAttributes();
void applySharedAttributes(JsonObject attrs);

#endif
