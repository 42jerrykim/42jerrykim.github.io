#include "vendor_audio.h"

static int g_gain = -1;

int va_set_gain(int gain)
{
    if (gain < 0 || gain > 100)
        return -1;
    g_gain = gain;
    return 0;
}

int va_get_gain(void)
{
    return g_gain;
}
